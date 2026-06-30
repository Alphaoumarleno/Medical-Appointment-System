from uuid import UUID
from datetime import datetime, date, time
from pydantic import BaseModel, ConfigDict
from app.models.doctor import AbsenceReason


# ── Specialty ────────────────────────────────────────────────────

class SpecialtyBase(BaseModel):
    name:        str
    description: str | None = None


class SpecialtyCreate(SpecialtyBase):
    pass


class SpecialtyOut(SpecialtyBase):
    model_config = ConfigDict(from_attributes=True)

    id:         UUID
    created_at: datetime


# ── Doctor ───────────────────────────────────────────────────────

class DoctorBase(BaseModel):
    center_id:    UUID
    specialty_id: UUID
    first_name:   str
    last_name:    str
    email:        str


class DoctorCreate(DoctorBase):
    pass


class DoctorUpdate(BaseModel):
    center_id:    UUID | None = None
    specialty_id: UUID | None = None
    first_name:   str | None = None
    last_name:    str | None = None
    email:        str | None = None


class DoctorOut(DoctorBase):
    model_config = ConfigDict(from_attributes=True)

    id:         UUID
    created_at: datetime


class DoctorWithDetails(DoctorOut):
    full_name: str


# ── Schedule ─────────────────────────────────────────────────────

class DoctorScheduleBase(BaseModel):
    day_of_week:       int
    start_time:        time
    end_time:          time
    slot_duration_min: int = 30


class DoctorScheduleCreate(DoctorScheduleBase):
    pass


class DoctorScheduleOut(DoctorScheduleBase):
    model_config = ConfigDict(from_attributes=True)

    id:        UUID
    doctor_id: UUID


# ── Slot ─────────────────────────────────────────────────────────

class SlotOut(BaseModel):
    datetime:  datetime
    available: bool


# ── Absence ──────────────────────────────────────────────────────

class AbsenceCreate(BaseModel):
    start_date: date
    end_date:   date
    reason:     AbsenceReason
    notes:      str | None = None


class AbsenceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id:         UUID
    doctor_id:  UUID
    start_date: date
    end_date:   date
    reason:     AbsenceReason
    notes:      str | None
    created_at: datetime
