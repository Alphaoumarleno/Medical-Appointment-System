from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.models.appointment import AppointmentStatus


class AppointmentCreate(BaseModel):
    doctor_id:            UUID
    patient_name:         str
    patient_email:        str
    patient_phone:        str | None = None
    appointment_datetime: datetime
    notes:                str | None = None


class AppointmentUpdate(BaseModel):
    status: AppointmentStatus | None = None
    notes:  str | None = None


class AppointmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id:                   UUID
    doctor_id:            UUID
    patient_name:         str
    patient_email:        str
    patient_phone:        str | None
    appointment_datetime: datetime
    status:               AppointmentStatus
    notes:                str | None
    created_at:           datetime
