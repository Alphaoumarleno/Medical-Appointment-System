"""Tests for AppointmentService business logic."""
import uuid
from datetime import datetime, timezone
from unittest.mock import AsyncMock, MagicMock

import pytest
from fastapi import HTTPException

from app.models.appointment import Appointment, AppointmentStatus
from app.schemas.appointment import AppointmentCreate, AppointmentUpdate
from app.services.appointment import AppointmentService

# ── Constants ──────────────────────────────────────────────────────────────────

DOCTOR_ID = uuid.uuid4()
APPOINTMENT_ID = uuid.uuid4()
FUTURE_DT = datetime(2030, 3, 4, 9, 0, tzinfo=timezone.utc)
PAST_DT = datetime(2020, 1, 1, 9, 0, tzinfo=timezone.utc)


# ── Helpers ────────────────────────────────────────────────────────────────────

def make_appointment(**overrides) -> MagicMock:
    appt = MagicMock()
    appt.id = overrides.get("id", APPOINTMENT_ID)
    appt.doctor_id = overrides.get("doctor_id", DOCTOR_ID)
    appt.patient_name = overrides.get("patient_name", "Jean Dupont")
    appt.patient_email = overrides.get("patient_email", "jean@example.com")
    appt.patient_phone = overrides.get("patient_phone", None)
    appt.appointment_datetime = overrides.get("appointment_datetime", FUTURE_DT)
    appt.status = overrides.get("status", AppointmentStatus.pending)
    appt.notes = overrides.get("notes", None)
    return appt


def found_result(obj) -> MagicMock:
    """Mimics execute() -> scalar_one_or_none()."""
    r = MagicMock()
    r.scalar_one_or_none.return_value = obj
    return r


def list_result(items: list) -> MagicMock:
    """Mimics execute() -> scalars().all()."""
    r = MagicMock()
    r.scalars.return_value.all.return_value = items
    return r


def make_appointment_data(**overrides) -> AppointmentCreate:
    return AppointmentCreate(
        doctor_id=overrides.get("doctor_id", DOCTOR_ID),
        patient_name=overrides.get("patient_name", "Jean Dupont"),
        patient_email=overrides.get("patient_email", "jean@example.com"),
        appointment_datetime=overrides.get("appointment_datetime", FUTURE_DT),
    )


# ── create ─────────────────────────────────────────────────────────────────────

async def test_create_raises_409_when_slot_unavailable(mock_session):
    service = AppointmentService(mock_session)
    service.availability.is_slot_available = AsyncMock(return_value=False)

    with pytest.raises(HTTPException) as exc_info:
        await service.create(make_appointment_data())
    assert exc_info.value.status_code == 409


async def test_create_adds_appointment_to_session(mock_session):
    service = AppointmentService(mock_session)
    service.availability.is_slot_available = AsyncMock(return_value=True)
    mock_session.refresh = AsyncMock()

    await service.create(make_appointment_data())

    mock_session.add.assert_called_once()
    mock_session.flush.assert_called_once()
    mock_session.refresh.assert_called_once()


# ── get_by_id ──────────────────────────────────────────────────────────────────

async def test_get_by_id_not_found_raises_404(mock_session):
    mock_session.execute = AsyncMock(return_value=found_result(None))

    service = AppointmentService(mock_session)

    with pytest.raises(HTTPException) as exc_info:
        await service.get_by_id(APPOINTMENT_ID)
    assert exc_info.value.status_code == 404


async def test_get_by_id_returns_appointment(mock_session):
    appt = make_appointment()
    mock_session.execute = AsyncMock(return_value=found_result(appt))

    service = AppointmentService(mock_session)
    result = await service.get_by_id(APPOINTMENT_ID)

    assert result is appt


# ── list_by_doctor ─────────────────────────────────────────────────────────────

async def test_list_by_doctor_returns_all_appointments(mock_session):
    appts = [make_appointment(), make_appointment()]
    mock_session.execute = AsyncMock(return_value=list_result(appts))

    service = AppointmentService(mock_session)
    result = await service.list_by_doctor(DOCTOR_ID)

    assert len(result) == 2


async def test_list_by_doctor_returns_empty_list(mock_session):
    mock_session.execute = AsyncMock(return_value=list_result([]))

    service = AppointmentService(mock_session)
    result = await service.list_by_doctor(DOCTOR_ID)

    assert result == []


# ── list_by_patient_email ──────────────────────────────────────────────────────

async def test_list_by_patient_email_returns_matching_appointments(mock_session):
    appts = [make_appointment(patient_email="patient@example.com")]
    mock_session.execute = AsyncMock(return_value=list_result(appts))

    service = AppointmentService(mock_session)
    result = await service.list_by_patient_email("patient@example.com")

    assert len(result) == 1
    assert result[0].patient_email == "patient@example.com"


# ── cancel ─────────────────────────────────────────────────────────────────────

async def test_cancel_already_cancelled_raises_400(mock_session):
    appt = make_appointment(status=AppointmentStatus.cancelled)
    mock_session.execute = AsyncMock(return_value=found_result(appt))

    service = AppointmentService(mock_session)

    with pytest.raises(HTTPException) as exc_info:
        await service.cancel(APPOINTMENT_ID)
    assert exc_info.value.status_code == 400
    assert "déjà annulé" in exc_info.value.detail


async def test_cancel_past_appointment_raises_400(mock_session):
    appt = make_appointment(appointment_datetime=PAST_DT, status=AppointmentStatus.pending)
    mock_session.execute = AsyncMock(return_value=found_result(appt))

    service = AppointmentService(mock_session)

    with pytest.raises(HTTPException) as exc_info:
        await service.cancel(APPOINTMENT_ID)
    assert exc_info.value.status_code == 400
    assert "passé" in exc_info.value.detail


async def test_cancel_success_sets_status_cancelled(mock_session):
    appt = make_appointment(appointment_datetime=FUTURE_DT, status=AppointmentStatus.pending)
    mock_session.execute = AsyncMock(return_value=found_result(appt))
    mock_session.refresh = AsyncMock()

    service = AppointmentService(mock_session)
    await service.cancel(APPOINTMENT_ID)

    assert appt.status == AppointmentStatus.cancelled
    mock_session.flush.assert_called_once()


# ── update ─────────────────────────────────────────────────────────────────────

async def test_update_notes_field(mock_session):
    appt = make_appointment()
    mock_session.execute = AsyncMock(return_value=found_result(appt))
    mock_session.refresh = AsyncMock()

    service = AppointmentService(mock_session)
    await service.update(APPOINTMENT_ID, AppointmentUpdate(notes="Note mise à jour"))

    assert appt.notes == "Note mise à jour"
    mock_session.flush.assert_called_once()


async def test_update_status_field(mock_session):
    appt = make_appointment(status=AppointmentStatus.pending)
    mock_session.execute = AsyncMock(return_value=found_result(appt))
    mock_session.refresh = AsyncMock()

    service = AppointmentService(mock_session)
    await service.update(APPOINTMENT_ID, AppointmentUpdate(status=AppointmentStatus.confirmed))

    assert appt.status == AppointmentStatus.confirmed


async def test_update_none_fields_not_applied(mock_session):
    appt = make_appointment(notes="original note")
    mock_session.execute = AsyncMock(return_value=found_result(appt))
    mock_session.refresh = AsyncMock()

    service = AppointmentService(mock_session)
    # AppointmentUpdate with all None → exclude_none means nothing is set
    await service.update(APPOINTMENT_ID, AppointmentUpdate())

    assert appt.notes == "original note"
