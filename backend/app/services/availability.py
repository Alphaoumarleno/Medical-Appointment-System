from datetime import datetime, date, time, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from app.models.doctor import Doctor, DoctorSchedule, Absence
from app.models.appointment import Appointment, AppointmentStatus


class AvailabilityService:
    """
    Génère les créneaux disponibles d'un médecin sur une fenêtre de dates.

    Algorithme :
    1. Charger les plannings hebdomadaires du médecin (DoctorSchedule)
    2. Charger ses absences sur la fenêtre demandée
    3. Charger ses rendez-vous confirmés/pending sur la fenêtre
    4. Pour chaque jour de la fenêtre :
        a. Vérifier qu'il y a un planning ce jour-là (day_of_week)
        b. Vérifier que le médecin n'est pas absent ce jour-là
        c. Générer les slots toutes les `slot_duration_min` minutes
        d. Exclure les slots déjà réservés
    """

    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_available_slots(
        self,
        doctor_id: str,
        start_date: date,
        end_date: date,
    ) -> list[datetime]:
        schedules = await self._load_schedules(doctor_id)
        if not schedules:
            return []

        absences = await self._load_absences(doctor_id, start_date, end_date)
        booked = await self._load_booked_slots(doctor_id, start_date, end_date)

        schedule_map: dict[int, DoctorSchedule] = {s.day_of_week: s for s in schedules}
        absence_days: set[date] = self._expand_absence_days(absences)
        booked_set: set[datetime] = set(booked)

        available: list[datetime] = []
        current = start_date

        while current <= end_date:
            dow = current.weekday()  # 0=Monday, 6=Sunday

            if dow in schedule_map and current not in absence_days:
                schedule = schedule_map[dow]
                slots = self._generate_slots(current, schedule)
                for slot in slots:
                    if slot not in booked_set and slot > datetime.now(timezone.utc):
                        available.append(slot)

            current += timedelta(days=1)

        return available

    async def is_slot_available(
        self,
        doctor_id: str,
        slot_datetime: datetime,
    ) -> bool:
        slot_date = slot_datetime.date()

        schedules = await self._load_schedules(doctor_id)
        dow = slot_date.weekday()
        schedule_map = {s.day_of_week: s for s in schedules}

        if dow not in schedule_map:
            return False

        absences = await self._load_absences(doctor_id, slot_date, slot_date)
        if slot_date in self._expand_absence_days(absences):
            return False

        schedule = schedule_map[dow]
        slot_time = slot_datetime.time().replace(tzinfo=None)
        if not (schedule.start_time <= slot_time < schedule.end_time):
            return False

        slot_naive = slot_datetime.replace(tzinfo=None) if slot_datetime.tzinfo else slot_datetime
        result = await self.session.execute(
            select(Appointment).where(
                and_(
                    Appointment.doctor_id == doctor_id,
                    Appointment.appointment_datetime == slot_datetime,
                    Appointment.status != AppointmentStatus.cancelled,
                )
            )
        )
        return result.scalar_one_or_none() is None

    async def _load_schedules(self, doctor_id: str) -> list[DoctorSchedule]:
        result = await self.session.execute(
            select(DoctorSchedule).where(DoctorSchedule.doctor_id == doctor_id)
        )
        return list(result.scalars().all())

    async def _load_absences(
        self, doctor_id: str, start_date: date, end_date: date
    ) -> list[Absence]:
        result = await self.session.execute(
            select(Absence).where(
                and_(
                    Absence.doctor_id == doctor_id,
                    Absence.start_date <= end_date,
                    Absence.end_date >= start_date,
                )
            )
        )
        return list(result.scalars().all())

    async def _load_booked_slots(
        self, doctor_id: str, start_date: date, end_date: date
    ) -> list[datetime]:
        start_dt = datetime(start_date.year, start_date.month, start_date.day, tzinfo=timezone.utc)
        end_dt = datetime(end_date.year, end_date.month, end_date.day, 23, 59, 59, tzinfo=timezone.utc)

        result = await self.session.execute(
            select(Appointment.appointment_datetime).where(
                and_(
                    Appointment.doctor_id == doctor_id,
                    Appointment.appointment_datetime >= start_dt,
                    Appointment.appointment_datetime <= end_dt,
                    Appointment.status != AppointmentStatus.cancelled,
                )
            )
        )
        return list(result.scalars().all())

    @staticmethod
    def _expand_absence_days(absences: list[Absence]) -> set[date]:
        days: set[date] = set()
        for absence in absences:
            current = absence.start_date
            while current <= absence.end_date:
                days.add(current)
                current += timedelta(days=1)
        return days

    @staticmethod
    def _generate_slots(day: date, schedule: DoctorSchedule) -> list[datetime]:
        slots: list[datetime] = []
        current = datetime(
            day.year, day.month, day.day,
            schedule.start_time.hour, schedule.start_time.minute,
            tzinfo=timezone.utc,
        )
        end = datetime(
            day.year, day.month, day.day,
            schedule.end_time.hour, schedule.end_time.minute,
            tzinfo=timezone.utc,
        )
        delta = timedelta(minutes=schedule.slot_duration_min)

        while current < end:
            slots.append(current)
            current += delta

        return slots