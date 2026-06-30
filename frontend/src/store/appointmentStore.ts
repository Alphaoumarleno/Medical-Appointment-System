import { create } from 'zustand'
import type { MedicalCenter, Specialty, Doctor, Slot, Appointment, Step } from '@/types'

interface BookingState {
  // ── Booking flow state ─────────────────────────────────────────
  currentStep: Step

  selectedCenter:   MedicalCenter | null
  selectedSpecialty: Specialty   | null
  selectedDoctor:   Doctor       | null
  selectedSlot:     Slot         | null
  confirmedAppointment: Appointment | null

  // ── Loading / error ────────────────────────────────────────────
  isLoading: boolean
  error:     string | null

  // ── Actions ───────────────────────────────────────────────────
  setStep:      (step: Step) => void
  setCenter:    (center: MedicalCenter) => void
  setSpecialty: (specialty: Specialty) => void
  setDoctor:    (doctor: Doctor) => void
  setSlot:      (slot: Slot) => void
  setConfirmed: (appointment: Appointment) => void
  setLoading:   (loading: boolean) => void
  setError:     (error: string | null) => void
  reset:        () => void
}

const initialState = {
  currentStep:          'center' as Step,
  selectedCenter:       null,
  selectedSpecialty:    null,
  selectedDoctor:       null,
  selectedSlot:         null,
  confirmedAppointment: null,
  isLoading:            false,
  error:                null,
}

export const useBookingStore = create<BookingState>((set) => ({
  ...initialState,

  setStep:      (step)        => set({ currentStep: step, error: null }),
  setCenter:    (center)      => set({ selectedCenter: center, selectedSpecialty: null, selectedDoctor: null, selectedSlot: null, currentStep: 'specialty' }),
  setSpecialty: (specialty)   => set({ selectedSpecialty: specialty, selectedDoctor: null, selectedSlot: null, currentStep: 'doctor' }),
  setDoctor:    (doctor)      => set({ selectedDoctor: doctor, selectedSlot: null, currentStep: 'slot' }),
  setSlot:      (slot)        => set({ selectedSlot: slot, currentStep: 'form' }),
  setConfirmed: (appointment) => set({ confirmedAppointment: appointment, currentStep: 'confirm' }),
  setLoading:   (isLoading)   => set({ isLoading }),
  setError:     (error)       => set({ error }),
  reset:        ()            => set(initialState),
}))