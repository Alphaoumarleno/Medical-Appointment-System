from uuid import UUID
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.doctor import Doctor, DoctorSchedule, Absence
from app.schemas.doctor import (
    DoctorCreate, DoctorUpdate, DoctorOut, DoctorWithDetails,
    DoctorScheduleCreate, DoctorScheduleOut, SlotOut,
    AbsenceCreate, AbsenceOut,
)
from app.services.availability import AvailabilityService

router = APIRouter()


@router.get("/", response_model=list[DoctorWithDetails])
async def list_doctors(
    center_id: UUID | None = Query(None),
    specialty_id: UUID | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(Doctor)
    if center_id:
        query = query.where(Doctor.center_id == center_id)
    if specialty_id:
        query = query.where(Doctor.specialty_id == specialty_id)
    result = await db.execute(query.order_by(Doctor.last_name))
    doctors = result.scalars().all()
    return [
        DoctorWithDetails(**DoctorOut.model_validate(d).model_dump(), full_name=d.full_name)
        for d in doctors
    ]


@router.get("/{doctor_id}", response_model=DoctorWithDetails)
async def get_doctor(doctor_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Doctor).where(Doctor.id == doctor_id))
    doctor = result.scalar_one_or_none()
    if not doctor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Médecin introuvable.")
    return DoctorWithDetails(**DoctorOut.model_validate(doctor).model_dump(), full_name=doctor.full_name)


@router.post("/", response_model=DoctorOut, status_code=status.HTTP_201_CREATED)
async def create_doctor(data: DoctorCreate, db: AsyncSession = Depends(get_db)):
    doctor = Doctor(**data.model_dump())
    db.add(doctor)
    await db.flush()
    await db.refresh(doctor)
    return doctor


@router.patch("/{doctor_id}", response_model=DoctorOut)
async def update_doctor(doctor_id: UUID, data: DoctorUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Doctor).where(Doctor.id == doctor_id))
    doctor = result.scalar_one_or_none()
    if not doctor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Médecin introuvable.")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(doctor, field, value)
    await db.flush()
    await db.refresh(doctor)
    return doctor


@router.delete("/{doctor_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_doctor(doctor_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Doctor).where(Doctor.id == doctor_id))
    doctor = result.scalar_one_or_none()
    if not doctor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Médecin introuvable.")
    await db.delete(doctor)


@router.get("/{doctor_id}/slots", response_model=list[SlotOut])
async def get_available_slots(
    doctor_id: UUID,
    start_date: date = Query(default_factory=date.today),
    end_date: date = Query(None),
    db: AsyncSession = Depends(get_db),
):
    if end_date is None:
        from datetime import timedelta
        end_date = start_date + timedelta(days=30)

    if end_date < start_date:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="end_date doit être >= start_date.")

    svc = AvailabilityService(db)
    slots = await svc.get_available_slots(str(doctor_id), start_date, end_date)
    return [SlotOut(datetime=s, available=True) for s in slots]


@router.post("/{doctor_id}/schedules", response_model=DoctorScheduleOut, status_code=status.HTTP_201_CREATED)
async def add_schedule(doctor_id: UUID, data: DoctorScheduleCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Doctor).where(Doctor.id == doctor_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Médecin introuvable.")
    schedule = DoctorSchedule(doctor_id=doctor_id, **data.model_dump())
    db.add(schedule)
    await db.flush()
    await db.refresh(schedule)
    return schedule


@router.get("/{doctor_id}/schedules", response_model=list[DoctorScheduleOut])
async def list_schedules(doctor_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(DoctorSchedule)
        .where(DoctorSchedule.doctor_id == doctor_id)
        .order_by(DoctorSchedule.day_of_week)
    )
    return result.scalars().all()


# ── Absences ─────────────────────────────────────────────────────

@router.get("/{doctor_id}/absences", response_model=list[AbsenceOut])
async def list_absences(doctor_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Absence)
        .where(Absence.doctor_id == doctor_id)
        .order_by(Absence.start_date.desc())
    )
    return result.scalars().all()


@router.post("/{doctor_id}/absences", response_model=AbsenceOut, status_code=status.HTTP_201_CREATED)
async def create_absence(doctor_id: UUID, data: AbsenceCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Doctor).where(Doctor.id == doctor_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Médecin introuvable.")
    absence = Absence(doctor_id=doctor_id, **data.model_dump())
    db.add(absence)
    await db.flush()
    await db.refresh(absence)
    return absence