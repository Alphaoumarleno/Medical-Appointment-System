import { describe, it, expect, beforeEach } from 'vitest'
import { useBookingStore } from '@/store/appointmentStore'
import type { MedicalCenter, Specialty, Doctor, Slot, Appointment } from '@/types'

// ── Fixtures ──────────────────────────────────────────────────────────────────

const center: MedicalCenter = {
  id: 'center-1', name: 'Centre Médical Paris', address: '1 rue de la Paix',
  contact: '0100000000', created_at: '2026-01-01T00:00:00Z',
}
const specialty: Specialty = {
  id: 'spec-1', name: 'Cardiologie', description: null, created_at: '2026-01-01T00:00:00Z',
}
const doctor: Doctor = {
  id: 'doc-1', first_name: 'Jean', last_name: 'Dupont', full_name: 'Jean Dupont',
  email: 'dr.dupont@example.com', center_id: 'center-1', specialty_id: 'spec-1',
  created_at: '2026-01-01T00:00:00Z',
}
const slot: Slot = { datetime: '2030-03-04T09:00:00.000Z', available: true }
const appointment: Appointment = {
  id: 'appt-1', doctor_id: 'doc-1', patient_name: 'Alice Martin',
  patient_email: 'alice@example.com', patient_phone: null,
  appointment_datetime: '2030-03-04T09:00:00.000Z', status: 'pending',
  notes: null, created_at: '2026-01-01T00:00:00Z',
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('useBookingStore', () => {
  beforeEach(() => {
    useBookingStore.getState().reset()
  })

  it('starts with the correct initial state', () => {
    const s = useBookingStore.getState()
    expect(s.currentStep).toBe('center')
    expect(s.selectedCenter).toBeNull()
    expect(s.selectedSpecialty).toBeNull()
    expect(s.selectedDoctor).toBeNull()
    expect(s.selectedSlot).toBeNull()
    expect(s.confirmedAppointment).toBeNull()
    expect(s.isLoading).toBe(false)
    expect(s.error).toBeNull()
  })

  describe('setCenter', () => {
    it('stores the selected center', () => {
      useBookingStore.getState().setCenter(center)
      expect(useBookingStore.getState().selectedCenter).toEqual(center)
    })

    it('advances to specialty step', () => {
      useBookingStore.getState().setCenter(center)
      expect(useBookingStore.getState().currentStep).toBe('specialty')
    })

    it('clears specialty, doctor, and slot selections', () => {
      useBookingStore.setState({ selectedSpecialty: specialty, selectedDoctor: doctor, selectedSlot: slot })
      useBookingStore.getState().setCenter(center)
      const s = useBookingStore.getState()
      expect(s.selectedSpecialty).toBeNull()
      expect(s.selectedDoctor).toBeNull()
      expect(s.selectedSlot).toBeNull()
    })
  })

  describe('setSpecialty', () => {
    it('stores the selected specialty', () => {
      useBookingStore.getState().setSpecialty(specialty)
      expect(useBookingStore.getState().selectedSpecialty).toEqual(specialty)
    })

    it('advances to doctor step', () => {
      useBookingStore.getState().setSpecialty(specialty)
      expect(useBookingStore.getState().currentStep).toBe('doctor')
    })

    it('clears doctor and slot selections', () => {
      useBookingStore.setState({ selectedDoctor: doctor, selectedSlot: slot })
      useBookingStore.getState().setSpecialty(specialty)
      const s = useBookingStore.getState()
      expect(s.selectedDoctor).toBeNull()
      expect(s.selectedSlot).toBeNull()
    })
  })

  describe('setDoctor', () => {
    it('stores the selected doctor', () => {
      useBookingStore.getState().setDoctor(doctor)
      expect(useBookingStore.getState().selectedDoctor).toEqual(doctor)
    })

    it('advances to slot step', () => {
      useBookingStore.getState().setDoctor(doctor)
      expect(useBookingStore.getState().currentStep).toBe('slot')
    })

    it('clears slot selection', () => {
      useBookingStore.setState({ selectedSlot: slot })
      useBookingStore.getState().setDoctor(doctor)
      expect(useBookingStore.getState().selectedSlot).toBeNull()
    })
  })

  describe('setSlot', () => {
    it('stores the selected slot', () => {
      useBookingStore.getState().setSlot(slot)
      expect(useBookingStore.getState().selectedSlot).toEqual(slot)
    })

    it('advances to form step', () => {
      useBookingStore.getState().setSlot(slot)
      expect(useBookingStore.getState().currentStep).toBe('form')
    })
  })

  describe('setConfirmed', () => {
    it('stores the confirmed appointment', () => {
      useBookingStore.getState().setConfirmed(appointment)
      expect(useBookingStore.getState().confirmedAppointment).toEqual(appointment)
    })

    it('advances to confirm step', () => {
      useBookingStore.getState().setConfirmed(appointment)
      expect(useBookingStore.getState().currentStep).toBe('confirm')
    })
  })

  describe('reset', () => {
    it('restores all fields to initial values', () => {
      useBookingStore.setState({
        currentStep: 'form',
        selectedCenter: center,
        selectedSpecialty: specialty,
        selectedDoctor: doctor,
        selectedSlot: slot,
        confirmedAppointment: appointment,
        isLoading: true,
        error: 'some error',
      })

      useBookingStore.getState().reset()

      const s = useBookingStore.getState()
      expect(s.currentStep).toBe('center')
      expect(s.selectedCenter).toBeNull()
      expect(s.selectedSpecialty).toBeNull()
      expect(s.selectedDoctor).toBeNull()
      expect(s.selectedSlot).toBeNull()
      expect(s.confirmedAppointment).toBeNull()
      expect(s.isLoading).toBe(false)
      expect(s.error).toBeNull()
    })
  })

  describe('setStep', () => {
    it('changes the current step', () => {
      useBookingStore.getState().setStep('slot')
      expect(useBookingStore.getState().currentStep).toBe('slot')
    })

    it('clears the error', () => {
      useBookingStore.setState({ error: 'previous error' })
      useBookingStore.getState().setStep('doctor')
      expect(useBookingStore.getState().error).toBeNull()
    })
  })

  describe('setError / setLoading', () => {
    it('setError stores the error message', () => {
      useBookingStore.getState().setError('something went wrong')
      expect(useBookingStore.getState().error).toBe('something went wrong')
    })

    it('setError accepts null to clear error', () => {
      useBookingStore.setState({ error: 'existing error' })
      useBookingStore.getState().setError(null)
      expect(useBookingStore.getState().error).toBeNull()
    })

    it('setLoading toggles loading state', () => {
      useBookingStore.getState().setLoading(true)
      expect(useBookingStore.getState().isLoading).toBe(true)
      useBookingStore.getState().setLoading(false)
      expect(useBookingStore.getState().isLoading).toBe(false)
    })
  })
})
