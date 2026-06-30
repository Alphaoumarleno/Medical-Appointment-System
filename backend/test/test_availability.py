"""
Tests for AvailabilityService.

Static method tests have no DB dependency.
Async service tests mock the SQLAlchemy session.

Reference date: 2030-03-04 is a Monday (weekday=0), safely in the future.
"""
import uuid
from datetime import date, datetime, time, timezone
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.models.appointment import Appointment, AppointmentStatus
from app.models.doctor import Absence, AbsenceReason, DoctorSchedule
from app.services.availability import AvailabilityService

# ── Shared constants ───────────────────────────────────────────────────────────

DOCTOR_ID = str(uuid.uuid4())
FUTURE_MONDAY = date(2030, 3, 4)
PAST_NOW = datetime(2025, 1, 1, tzinfo=timezone.utc)


# ── Helpers ────────────────────────────────────────────────────────────────────

def make_schedule(
    day_of_week: int,
    start: time,
    end: time,
    duration: int = 30,
) -> MagicMock:
    s = MagicMock(spec=DoctorSchedule)
    s.day_of_week = day_of_week
    s.start_time = start
    s.end_time = end
    s.slot_duration_min = duration
    return s


def make_absence(start: date, end: date) -> MagicMock:
    a = MagicMock(spec=Absence)
    a.start_date = start
    a.end_date = end
    a.reason = AbsenceReason.maladie
    return a


def scalars_result(items: list) -> MagicMock:
    """Mimics session.execute() -> result.scalars().all()."""
    result = MagicMock()
    result.scalars.return_value.all.return_value = items
    return result


def scalar_one_result(value) -> MagicMock:
    """Mimics session.execute() -> result.scalar_one_or_none()."""
    result = MagicMock()
    result.scalar_one_or_none.return_value = value
    return result


# ── _expand_absence_days (static) ─────────────────────────────────────────────

def test_expand_absence_days_empty_list():
    assert AvailabilityService._expand_absence_days([]) == set()


def test_expand_absence_days_single_day():
    absence = make_absence(date(2030, 3, 4), date(2030, 3, 4))
    result = AvailabilityService._expand_absence_days([absence])
    assert result == {date(2030, 3, 4)}


def test_expand_absence_days_three_day_range():
    absence = make_absence(date(2030, 3, 4), date(2030, 3, 6))
    result = AvailabilityService._expand_absence_days([absence])
    assert result == {date(2030, 3, 4), date(2030, 3, 5), date(2030, 3, 6)}


def test_expand_absence_days_multiple_absences():
    a1 = make_absence(date(2030, 3, 4), date(2030, 3, 5))
    a2 = make_absence(date(2030, 3, 10), date(2030, 3, 10))
    result = AvailabilityService._expand_absence_days([a1, a2])
    assert result == {date(2030, 3, 4), date(2030, 3, 5), date(2030, 3, 10)}


# ── _generate_slots (static) ──────────────────────────────────────────────────

def test_generate_slots_30min_interval():
    schedule = make_schedule(0, time(9, 0), time(10, 0), 30)
    slots = AvailabilityService._generate_slots(FUTURE_MONDAY, schedule)
    assert slots == [
        datetime(2030, 3, 4, 9, 0, tzinfo=timezone.utc),
        datetime(2030, 3, 4, 9, 30, tzinfo=timezone.utc),
    ]


def test_generate_slots_60min_interval():
    schedule = make_schedule(0, time(8, 0), time(11, 0), 60)
    slots = AvailabilityService._generate_slots(FUTURE_MONDAY, schedule)
    assert len(slots) == 3
    assert slots[0] == datetime(2030, 3, 4, 8, 0, tzinfo=timezone.utc)
    assert slots[-1] == datetime(2030, 3, 4, 10, 0, tzinfo=timezone.utc)


def test_generate_slots_excludes_end_time():
    schedule = make_schedule(0, time(9, 0), time(9, 30), 30)
    slots = AvailabilityService._generate_slots(FUTURE_MONDAY, schedule)
    assert len(slots) == 1
    assert slots[0] == datetime(2030, 3, 4, 9, 0, tzinfo=timezone.utc)


def test_generate_slots_empty_when_start_equals_end():
    schedule = make_schedule(0, time(9, 0), time(9, 0), 30)
    slots = AvailabilityService._generate_slots(FUTURE_MONDAY, schedule)
    assert slots == []


# ── get_available_slots (async) ───────────────────────────────────────────────

async def test_get_available_slots_returns_empty_when_no_schedules(mock_session):
    mock_session.execute = AsyncMock(return_value=scalars_result([]))

    service = AvailabilityService(mock_session)
    slots = await service.get_available_slots(DOCTOR_ID, FUTURE_MONDAY, FUTURE_MONDAY)

    assert slots == []


async def test_get_available_slots_returns_future_slots(mock_session):
    schedule = make_schedule(0, time(9, 0), time(10, 0), 30)

    mock_session.execute = AsyncMock(side_effect=[
        scalars_result([schedule]),
        scalars_result([]),
        scalars_result([]),
    ])

    service = AvailabilityService(mock_session)

    with patch("app.services.availability.datetime") as mock_dt:
        mock_dt.now.return_value = PAST_NOW
        mock_dt.side_effect = lambda *a, **kw: datetime(*a, **kw)
        slots = await service.get_available_slots(DOCTOR_ID, FUTURE_MONDAY, FUTURE_MONDAY)

    assert datetime(2030, 3, 4, 9, 0, tzinfo=timezone.utc) in slots
    assert datetime(2030, 3, 4, 9, 30, tzinfo=timezone.utc) in slots
    assert len(slots) == 2


async def test_get_available_slots_excludes_absent_day(mock_session):
    schedule = make_schedule(0, time(9, 0), time(10, 0), 30)
    absence = make_absence(FUTURE_MONDAY, FUTURE_MONDAY)

    mock_session.execute = AsyncMock(side_effect=[
        scalars_result([schedule]),
        scalars_result([absence]),
        scalars_result([]),
    ])

    service = AvailabilityService(mock_session)

    with patch("app.services.availability.datetime") as mock_dt:
        mock_dt.now.return_value = PAST_NOW
        mock_dt.side_effect = lambda *a, **kw: datetime(*a, **kw)
        slots = await service.get_available_slots(DOCTOR_ID, FUTURE_MONDAY, FUTURE_MONDAY)

    assert slots == []


async def test_get_available_slots_excludes_booked_slot(mock_session):
    schedule = make_schedule(0, time(9, 0), time(10, 0), 30)
    booked_slot = datetime(2030, 3, 4, 9, 0, tzinfo=timezone.utc)

    mock_session.execute = AsyncMock(side_effect=[
        scalars_result([schedule]),
        scalars_result([]),
        scalars_result([booked_slot]),
    ])

    service = AvailabilityService(mock_session)

    with patch("app.services.availability.datetime") as mock_dt:
        mock_dt.now.return_value = PAST_NOW
        mock_dt.side_effect = lambda *a, **kw: datetime(*a, **kw)
        slots = await service.get_available_slots(DOCTOR_ID, FUTURE_MONDAY, FUTURE_MONDAY)

    assert datetime(2030, 3, 4, 9, 0, tzinfo=timezone.utc) not in slots
    assert datetime(2030, 3, 4, 9, 30, tzinfo=timezone.utc) in slots


async def test_get_available_slots_skips_day_without_schedule(mock_session):
    """Tuesday schedule but window covers only Monday: no slots returned."""
    schedule = make_schedule(1, time(9, 0), time(10, 0), 30)

    mock_session.execute = AsyncMock(side_effect=[
        scalars_result([schedule]),
        scalars_result([]),
        scalars_result([]),
    ])

    service = AvailabilityService(mock_session)

    with patch("app.services.availability.datetime") as mock_dt:
        mock_dt.now.return_value = PAST_NOW
        mock_dt.side_effect = lambda *a, **kw: datetime(*a, **kw)
        slots = await service.get_available_slots(DOCTOR_ID, FUTURE_MONDAY, FUTURE_MONDAY)

    assert slots == []


# ── is_slot_available (async) ─────────────────────────────────────────────────

async def test_is_slot_available_no_schedule_for_day(mock_session):
    # Tuesday (1) schedule, slot is Monday (0)
    schedule = make_schedule(1, time(9, 0), time(10, 0), 30)
    mock_session.execute = AsyncMock(return_value=scalars_result([schedule]))

    service = AvailabilityService(mock_session)
    monday_slot = datetime(2030, 3, 4, 9, 0, tzinfo=timezone.utc)
    assert await service.is_slot_available(DOCTOR_ID, monday_slot) is False


async def test_is_slot_available_during_absence(mock_session):
    schedule = make_schedule(0, time(9, 0), time(10, 0), 30)
    absence = make_absence(FUTURE_MONDAY, FUTURE_MONDAY)

    mock_session.execute = AsyncMock(side_effect=[
        scalars_result([schedule]),
        scalars_result([absence]),
    ])

    service = AvailabilityService(mock_session)
    slot = datetime(2030, 3, 4, 9, 0, tzinfo=timezone.utc)
    assert await service.is_slot_available(DOCTOR_ID, slot) is False


async def test_is_slot_available_outside_schedule_hours(mock_session):
    schedule = make_schedule(0, time(9, 0), time(10, 0), 30)

    mock_session.execute = AsyncMock(side_effect=[
        scalars_result([schedule]),
        scalars_result([]),
    ])

    service = AvailabilityService(mock_session)
    slot_outside = datetime(2030, 3, 4, 11, 0, tzinfo=timezone.utc)
    assert await service.is_slot_available(DOCTOR_ID, slot_outside) is False


async def test_is_slot_available_slot_already_taken(mock_session):
    schedule = make_schedule(0, time(9, 0), time(10, 0), 30)
    existing = MagicMock(spec=Appointment)

    mock_session.execute = AsyncMock(side_effect=[
        scalars_result([schedule]),
        scalars_result([]),
        scalar_one_result(existing),
    ])

    service = AvailabilityService(mock_session)
    slot = datetime(2030, 3, 4, 9, 0, tzinfo=timezone.utc)
    assert await service.is_slot_available(DOCTOR_ID, slot) is False


async def test_is_slot_available_success(mock_session):
    schedule = make_schedule(0, time(9, 0), time(10, 0), 30)

    mock_session.execute = AsyncMock(side_effect=[
        scalars_result([schedule]),
        scalars_result([]),
        scalar_one_result(None),
    ])

    service = AvailabilityService(mock_session)
    slot = datetime(2030, 3, 4, 9, 0, tzinfo=timezone.utc)
    assert await service.is_slot_available(DOCTOR_ID, slot) is True
