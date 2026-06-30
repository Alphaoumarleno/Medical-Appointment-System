from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.center import MedicalCenter
from app.schemas.center import MedicalCenterCreate, MedicalCenterOut, MedicalCenterUpdate

router = APIRouter()


@router.get("/", response_model=list[MedicalCenterOut])
async def list_centers(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MedicalCenter).order_by(MedicalCenter.name))
    return result.scalars().all()


@router.get("/{center_id}", response_model=MedicalCenterOut)
async def get_center(center_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MedicalCenter).where(MedicalCenter.id == center_id))
    center = result.scalar_one_or_none()
    if not center:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Centre introuvable.")
    return center


@router.post("/", response_model=MedicalCenterOut, status_code=status.HTTP_201_CREATED)
async def create_center(data: MedicalCenterCreate, db: AsyncSession = Depends(get_db)):
    center = MedicalCenter(**data.model_dump())
    db.add(center)
    await db.flush()
    await db.refresh(center)
    return center


@router.patch("/{center_id}", response_model=MedicalCenterOut)
async def update_center(center_id: UUID, data: MedicalCenterUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MedicalCenter).where(MedicalCenter.id == center_id))
    center = result.scalar_one_or_none()
    if not center:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Centre introuvable.")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(center, field, value)
    await db.flush()
    await db.refresh(center)
    return center


@router.delete("/{center_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_center(center_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MedicalCenter).where(MedicalCenter.id == center_id))
    center = result.scalar_one_or_none()
    if not center:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Centre introuvable.")
    await db.delete(center)