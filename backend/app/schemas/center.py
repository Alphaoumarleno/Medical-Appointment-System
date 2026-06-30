from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class MedicalCenterBase(BaseModel):
    name:    str
    address: str
    contact: str


class MedicalCenterCreate(MedicalCenterBase):
    pass


class MedicalCenterUpdate(BaseModel):
    name:    str | None = None
    address: str | None = None
    contact: str | None = None


class MedicalCenterOut(MedicalCenterBase):
    model_config = ConfigDict(from_attributes=True)

    id:         UUID
    created_at: datetime
