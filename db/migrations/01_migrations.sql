-- ============================================================
-- Medical Appointment App — Database Schema
-- Branch: feature/database-schema
-- PostgreSQL 15+
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";  -- provides gen_random_uuid()

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE absence_reason AS ENUM ('maladie', 'congés', 'autre');
CREATE TYPE appointment_status AS ENUM ('pending', 'confirmed', 'cancelled');
CREATE TYPE user_role AS ENUM ('admin', 'patient');
CREATE TYPE day_of_week AS ENUM ('0','1','2','3','4','5','6'); -- 0=Monday

-- ============================================================
-- TABLES
-- ============================================================

-- 1. Medical centers
CREATE TABLE medical_centers (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(150) NOT NULL,
    address     TEXT         NOT NULL,
    contact     VARCHAR(100) NOT NULL,  -- phone or email
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 2. Medical specialties
CREATE TABLE specialties (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Doctors
CREATE TABLE doctors (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    center_id    UUID         NOT NULL REFERENCES medical_centers(id) ON DELETE RESTRICT,
    specialty_id UUID         NOT NULL REFERENCES specialties(id)     ON DELETE RESTRICT,
    first_name   VARCHAR(80)  NOT NULL,
    last_name    VARCHAR(80)  NOT NULL,
    email        VARCHAR(150) NOT NULL UNIQUE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 4. Doctor weekly schedules (recurring availability)
--    day_of_week: 0=Monday … 6=Sunday
--    slot_duration_min: granularity of appointment slots (e.g. 30)
CREATE TABLE doctor_schedules (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id           UUID    NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    day_of_week         SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time          TIME    NOT NULL,
    end_time            TIME    NOT NULL,
    slot_duration_min   SMALLINT NOT NULL DEFAULT 30 CHECK (slot_duration_min > 0),
    CONSTRAINT chk_schedule_times CHECK (end_time > start_time),
    CONSTRAINT uq_doctor_day UNIQUE (doctor_id, day_of_week)
);

-- 5. Doctor absences
CREATE TABLE absences (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id   UUID           NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    start_date  DATE           NOT NULL,
    end_date    DATE           NOT NULL,
    reason      absence_reason NOT NULL,
    notes       TEXT,
    created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_absence_dates CHECK (end_date >= start_date)
);

-- 6. Appointments
CREATE TABLE appointments (
    id                   UUID               PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id            UUID               NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,
    patient_name         VARCHAR(150)       NOT NULL,
    patient_email        VARCHAR(150)       NOT NULL,
    patient_phone        VARCHAR(30),
    appointment_datetime TIMESTAMPTZ        NOT NULL,
    status               appointment_status NOT NULL DEFAULT 'pending',
    notes                TEXT,
    created_at           TIMESTAMPTZ        NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ        NOT NULL DEFAULT NOW(),
    -- Business rule: a doctor can have only one appointment per time slot
    CONSTRAINT uq_doctor_slot UNIQUE (doctor_id, appointment_datetime)
);

-- 7. Users (bonus: authentication)
CREATE TABLE users (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(150) NOT NULL UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    full_name       VARCHAR(150),
    role            user_role   NOT NULL DEFAULT 'patient',
    is_active       BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

-- Appointments: frequent queries by doctor + date range
CREATE INDEX idx_appointments_doctor_datetime
    ON appointments (doctor_id, appointment_datetime)
    WHERE status != 'cancelled';

-- Absences: frequent queries by doctor + date range
CREATE INDEX idx_absences_doctor_dates
    ON absences (doctor_id, start_date, end_date);

-- Doctors: filter by center and specialty
CREATE INDEX idx_doctors_center    ON doctors (center_id);
CREATE INDEX idx_doctors_specialty ON doctors (specialty_id);

-- Schedules: look up by doctor
CREATE INDEX idx_schedules_doctor ON doctor_schedules (doctor_id);

-- ============================================================
-- TRIGGER: auto-update updated_at
-- ============================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_medical_centers_updated_at
    BEFORE UPDATE ON medical_centers
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_doctors_updated_at
    BEFORE UPDATE ON doctors
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_appointments_updated_at
    BEFORE UPDATE ON appointments
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
