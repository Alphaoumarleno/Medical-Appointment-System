from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.doctor import Specialty
from app.schemas.doctor import SpecialtyCreate, SpecialtyOut

router = APIRouter()


@router.get("/", response_model=list[SpecialtyOut])
async def list_specialties(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Specialty).order_by(Specialty.name))
    return result.scalars().all()


@router.get("/{specialty_id}", response_model=SpecialtyOut)
async def get_specialty(specialty_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Specialty).where(Specialty.id == specialty_id))
    specialty = result.scalar_one_or_none()
    if not specialty:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Spécialité introuvable.")
    return specialty


@router.post("/", response_model=SpecialtyOut, status_code=status.HTTP_201_CREATED)
async def create_specialty(data: SpecialtyCreate, db: AsyncSession = Depends(get_db)):
    specialty = Specialty(**data.model_dump())
    db.add(specialty)
    await db.flush()
    await db.refresh(specialty)
    return specialty


@router.delete("/{specialty_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_specialty(specialty_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Specialty).where(Specialty.id == specialty_id))
    specialty = result.scalar_one_or_none()
    if not specialty:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Spécialité introuvable.")
    await db.delete(specialty)