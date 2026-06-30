from uuid import UUID
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.schemas.appointment import AppointmentCreate, AppointmentOut, AppointmentUpdate
from app.services.appointment import AppointmentService

router = APIRouter()


@router.post("/", response_model=AppointmentOut, status_code=status.HTTP_201_CREATED)
async def book_appointment(data: AppointmentCreate, db: AsyncSession = Depends(get_db)):
    svc = AppointmentService(db)
    return await svc.create(data)


@router.get("/", response_model=list[AppointmentOut])
async def list_appointments(
    doctor_id: UUID | None = Query(None),
    patient_email: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    svc = AppointmentService(db)
    if doctor_id:
        return await svc.list_by_doctor(doctor_id)
    if patient_email:
        return await svc.list_by_patient_email(patient_email)
    return []


@router.get("/{appointment_id}", response_model=AppointmentOut)
async def get_appointment(appointment_id: UUID, db: AsyncSession = Depends(get_db)):
    svc = AppointmentService(db)
    return await svc.get_by_id(appointment_id)


@router.patch("/{appointment_id}", response_model=AppointmentOut)
async def update_appointment(
    appointment_id: UUID,
    data: AppointmentUpdate,
    db: AsyncSession = Depends(get_db),
):
    svc = AppointmentService(db)
    return await svc.update(appointment_id, data)


@router.delete("/{appointment_id}/cancel", response_model=AppointmentOut)
async def cancel_appointment(appointment_id: UUID, db: AsyncSession = Depends(get_db)):
    svc = AppointmentService(db)
    return await svc.cancel(appointment_id)