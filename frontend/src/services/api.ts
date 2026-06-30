import axios from 'axios'
import type {
  MedicalCenter, Specialty, Doctor, Absence, AbsenceReason,
  Appointment, AppointmentCreate, Slot, Token, UserCreate, UserOut,
} from '@/types'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  headers: { 'Content-Type': 'application/json' },
})

// ── JWT injection ────────────────────────────────────────────────
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Global error handler ─────────────────────────────────────────
client.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ── Centers ──────────────────────────────────────────────────────
export const centersApi = {
  list: () => client.get<MedicalCenter[]>('/api/centers/').then(r => r.data),
  get:  (id: string) => client.get<MedicalCenter>(`/api/centers/${id}`).then(r => r.data),
}

// ── Specialties ──────────────────────────────────────────────────
export const specialtiesApi = {
  list: () => client.get<Specialty[]>('/api/specialties/').then(r => r.data),
}

// ── Doctors ──────────────────────────────────────────────────────
export const doctorsApi = {
  list: (params?: { center_id?: string; specialty_id?: string }) =>
    client.get<Doctor[]>('/api/doctors/', { params }).then(r => r.data),

  get: (id: string) =>
    client.get<Doctor>(`/api/doctors/${id}`).then(r => r.data),

  slots: (id: string, startDate: string, endDate: string) =>
    client.get<Slot[]>(`/api/doctors/${id}/slots`, {
      params: { start_date: startDate, end_date: endDate },
    }).then(r => r.data),

  absences: (id: string) =>
    client.get<Absence[]>(`/api/doctors/${id}/absences`).then(r => r.data),

  createAbsence: (id: string, data: { start_date: string; end_date: string; reason: AbsenceReason; notes?: string }) =>
    client.post<Absence>(`/api/doctors/${id}/absences`, data).then(r => r.data),
}

// ── Appointments ─────────────────────────────────────────────────
export const appointmentsApi = {
  create: (data: AppointmentCreate) =>
    client.post<Appointment>('/api/appointments/', data).then(r => r.data),

  get: (id: string) =>
    client.get<Appointment>(`/api/appointments/${id}`).then(r => r.data),

  listByPatient: (email: string) =>
    client.get<Appointment[]>('/api/appointments/', { params: { patient_email: email } }).then(r => r.data),

  listByDoctor: (doctorId: string) =>
    client.get<Appointment[]>('/api/appointments/', { params: { doctor_id: doctorId } }).then(r => r.data),

  cancel: (id: string) =>
    client.delete<Appointment>(`/api/appointments/${id}/cancel`).then(r => r.data),
}

// ── Auth ─────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) => {
    const form = new URLSearchParams()
    form.append('username', email)
    form.append('password', password)
    return client.post<Token>('/api/auth/token', form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }).then(r => r.data)
  },
  register: (data: UserCreate) =>
    client.post<UserOut>('/api/auth/register', data).then(r => r.data),
}