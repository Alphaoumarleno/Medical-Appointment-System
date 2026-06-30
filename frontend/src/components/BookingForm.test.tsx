import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import BookingForm from '@/components/BookingForm'
import { useBookingStore } from '@/store/appointmentStore'
import type { Appointment } from '@/types'

vi.mock('@/services/api', () => ({
  appointmentsApi: {
    create: vi.fn(),
  },
}))

import { appointmentsApi } from '@/services/api'

// ── Fixtures ──────────────────────────────────────────────────────────────────

const mockDoctor = {
  id: 'doc-1', first_name: 'Jean', last_name: 'Dupont', full_name: 'Jean Dupont',
  email: 'dr@example.com', center_id: 'c1', specialty_id: 's1', created_at: '',
}
const mockSlot = { datetime: '2030-03-04T09:00:00.000Z', available: true }
const mockSpecialty = { id: 's1', name: 'Cardiologie', description: null, created_at: '' }

const mockConfirmedAppointment: Appointment = {
  id: 'appt-1', doctor_id: 'doc-1', patient_name: 'Alice', patient_email: 'alice@example.com',
  patient_phone: null, appointment_datetime: '2030-03-04T09:00:00.000Z',
  status: 'pending', notes: null, created_at: '',
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('BookingForm', () => {
  beforeEach(() => {
    useBookingStore.setState({
      currentStep: 'form',
      selectedDoctor: mockDoctor,
      selectedSlot: mockSlot,
      selectedSpecialty: mockSpecialty,
      selectedCenter: null,
      confirmedAppointment: null,
      isLoading: false,
      error: null,
    })
    vi.clearAllMocks()
  })

  describe('rendering', () => {
    it('renders the name input', () => {
      render(<BookingForm />)
      expect(screen.getByPlaceholderText('Jean Dupont')).toBeInTheDocument()
    })

    it('renders the email input', () => {
      render(<BookingForm />)
      expect(screen.getByPlaceholderText('jean.dupont@email.com')).toBeInTheDocument()
    })

    it('renders the phone input', () => {
      render(<BookingForm />)
      expect(screen.getByPlaceholderText('06 12 34 56 78')).toBeInTheDocument()
    })

    it('renders the notes textarea', () => {
      render(<BookingForm />)
      expect(screen.getByPlaceholderText('Motif de consultation…')).toBeInTheDocument()
    })

    it('shows the selected doctor full name', () => {
      render(<BookingForm />)
      expect(screen.getByText(/Jean Dupont/)).toBeInTheDocument()
    })

    it('shows the specialty name', () => {
      render(<BookingForm />)
      expect(screen.getByText(/Cardiologie/)).toBeInTheDocument()
    })

    it('renders the submit button', () => {
      render(<BookingForm />)
      expect(screen.getByRole('button', { name: /Confirmer le rendez-vous/ })).toBeInTheDocument()
    })
  })

  describe('form submission', () => {
    it('calls appointmentsApi.create with the correct payload', async () => {
      const user = userEvent.setup()
      vi.mocked(appointmentsApi.create).mockResolvedValue(mockConfirmedAppointment)

      render(<BookingForm />)

      await user.type(screen.getByPlaceholderText('Jean Dupont'), 'Alice Martin')
      await user.type(screen.getByPlaceholderText('jean.dupont@email.com'), 'alice@example.com')
      await user.click(screen.getByRole('button', { name: /Confirmer/ }))

      await waitFor(() => {
        expect(appointmentsApi.create).toHaveBeenCalledWith(
          expect.objectContaining({
            doctor_id: 'doc-1',
            patient_name: 'Alice Martin',
            patient_email: 'alice@example.com',
            appointment_datetime: mockSlot.datetime,
          })
        )
      })
    })

    it('passes phone number when filled in', async () => {
      const user = userEvent.setup()
      vi.mocked(appointmentsApi.create).mockResolvedValue(mockConfirmedAppointment)

      render(<BookingForm />)

      await user.type(screen.getByPlaceholderText('Jean Dupont'), 'Alice')
      await user.type(screen.getByPlaceholderText('jean.dupont@email.com'), 'alice@example.com')
      await user.type(screen.getByPlaceholderText('06 12 34 56 78'), '0612345678')
      await user.click(screen.getByRole('button', { name: /Confirmer/ }))

      await waitFor(() => {
        expect(appointmentsApi.create).toHaveBeenCalledWith(
          expect.objectContaining({ patient_phone: '0612345678' })
        )
      })
    })

    it('advances to confirm step on successful submission', async () => {
      const user = userEvent.setup()
      vi.mocked(appointmentsApi.create).mockResolvedValue(mockConfirmedAppointment)

      render(<BookingForm />)

      await user.type(screen.getByPlaceholderText('Jean Dupont'), 'Alice')
      await user.type(screen.getByPlaceholderText('jean.dupont@email.com'), 'alice@example.com')
      await user.click(screen.getByRole('button', { name: /Confirmer/ }))

      await waitFor(() => {
        expect(useBookingStore.getState().currentStep).toBe('confirm')
        expect(useBookingStore.getState().confirmedAppointment).toEqual(mockConfirmedAppointment)
      })
    })
  })

  describe('error handling', () => {
    it('shows error message when API call fails', async () => {
      const user = userEvent.setup()
      vi.mocked(appointmentsApi.create).mockRejectedValue(new Error('Network error'))

      render(<BookingForm />)

      await user.type(screen.getByPlaceholderText('Jean Dupont'), 'Alice')
      await user.type(screen.getByPlaceholderText('jean.dupont@email.com'), 'alice@example.com')
      await user.click(screen.getByRole('button', { name: /Confirmer/ }))

      await waitFor(() => {
        expect(screen.getByText(/Une erreur est survenue/)).toBeInTheDocument()
      })
    })
  })

  describe('loading state', () => {
    it('disables submit button and shows loading text while submitting', async () => {
      const user = userEvent.setup()
      let resolve: (v: Appointment) => void
      vi.mocked(appointmentsApi.create).mockReturnValue(
        new Promise((res) => { resolve = res })
      )

      render(<BookingForm />)

      await user.type(screen.getByPlaceholderText('Jean Dupont'), 'Alice')
      await user.type(screen.getByPlaceholderText('jean.dupont@email.com'), 'alice@example.com')
      await user.click(screen.getByRole('button', { name: /Confirmer/ }))

      await waitFor(() => {
        const btn = screen.getByRole('button', { name: /Réservation en cours/ })
        expect(btn).toBeDisabled()
      })

      await act(async () => {
        resolve!(mockConfirmedAppointment)
      })
    })
  })
})
