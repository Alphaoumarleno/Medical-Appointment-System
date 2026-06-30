from datetime import datetime, timezone
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models.appointment import Appointment, AppointmentStatus
from app.schemas.appointment import AppointmentCreate, AppointmentUpdate
from app.services.availability import AvailabilityService


class AppointmentService:

    def __init__(self, session: AsyncSession):
        self.session = session
        self.availability = AvailabilityService(session)

    async def create(self, data: AppointmentCreate) -> Appointment:
        is_available = await self.availability.is_slot_available(
            str(data.doctor_id), data.appointment_datetime
        )
        if not is_available:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Ce créneau n'est pas disponible.",
            )

        appointment = Appointment(**data.model_dump())
        self.session.add(appointment)
        await self.session.flush()
        await self.session.refresh(appointment)
        return appointment

    async def get_by_id(self, appointment_id: UUID) -> Appointment:
        result = await self.session.execute(
            select(Appointment).where(Appointment.id == appointment_id)
        )
        appointment = result.scalar_one_or_none()
        if not appointment:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Rendez-vous introuvable.")
        return appointment

    async def list_by_doctor(self, doctor_id: UUID) -> list[Appointment]:
        result = await self.session.execute(
            select(Appointment)
            .where(Appointment.doctor_id == doctor_id)
            .order_by(Appointment.appointment_datetime)
        )
        return list(result.scalars().all())

    async def list_by_patient_email(self, email: str) -> list[Appointment]:
        result = await self.session.execute(
            select(Appointment)
            .where(Appointment.patient_email == email)
            .order_by(Appointment.appointment_datetime)
        )
        return list(result.scalars().all())

    async def cancel(self, appointment_id: UUID) -> Appointment:
        appointment = await self.get_by_id(appointment_id)

        if appointment.status == AppointmentStatus.cancelled:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ce rendez-vous est déjà annulé.",
            )
        if appointment.appointment_datetime < datetime.now(timezone.utc):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Impossible d'annuler un rendez-vous passé.",
            )

        appointment.status = AppointmentStatus.cancelled
        await self.session.flush()
        await self.session.refresh(appointment)
        return appointment

    async def update(self, appointment_id: UUID, data: AppointmentUpdate) -> Appointment:
        appointment = await self.get_by_id(appointment_id)
        for field, value in data.model_dump(exclude_none=True).items():
            setattr(appointment, field, value)
        await self.session.flush()
        await self.session.refresh(appointment)
        return appointment