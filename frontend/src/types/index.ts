// ── Entities ────────────────────────────────────────────────────

export interface MedicalCenter {
  id: string
  name: string
  address: string
  contact: string
  created_at: string
}

export interface Specialty {
  id: string
  name: string
  description: string | null
  created_at: string
}

export interface Doctor {
  id: string
  first_name: string
  last_name: string
  full_name: string
  email: string
  center_id: string
  specialty_id: string
  created_at: string
}

export interface DoctorSchedule {
  id: string
  doctor_id: string
  day_of_week: number
  start_time: string
  end_time: string
  slot_duration_min: number
}

export type AbsenceReason = 'maladie' | 'congés' | 'autre'

export interface Absence {
  id: string
  doctor_id: string
  start_date: string
  end_date: string
  reason: AbsenceReason
  notes: string | null
  created_at: string
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled'

export interface Appointment {
  id: string
  doctor_id: string
  patient_name: string
  patient_email: string
  patient_phone: string | null
  appointment_datetime: string
  status: AppointmentStatus
  notes: string | null
  created_at: string
}

export interface Slot {
  datetime: string
  available: boolean
}

// ── Payloads ────────────────────────────────────────────────────

export interface AppointmentCreate {
  doctor_id: string
  patient_name: string
  patient_email: string
  patient_phone?: string
  appointment_datetime: string
  notes?: string
}

// ── Auth ────────────────────────────────────────────────────────

export interface Token {
  access_token: string
  token_type: string
}

export interface UserCreate {
  email: string
  password: string
  full_name?: string
}

export interface UserOut {
  email: string
  full_name: string | null
  role: 'admin' | 'patient'
}

// ── UI helpers ──────────────────────────────────────────────────

export type Step = 'center' | 'specialty' | 'doctor' | 'slot' | 'form' | 'confirm'