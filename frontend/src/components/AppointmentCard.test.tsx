import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import AppointmentCard from '@/components/AppointmentCard'
import type { Appointment } from '@/types'

// ── Fixture ───────────────────────────────────────────────────────────────────

const base: Appointment = {
  id: 'abc12345-0000-0000-0000-000000000000',
  doctor_id: 'doc-1',
  patient_name: 'Alice Martin',
  patient_email: 'alice@example.com',
  patient_phone: '0600000000',
  appointment_datetime: '2030-03-04T09:00:00.000Z',
  status: 'pending',
  notes: null,
  created_at: '2026-01-01T00:00:00Z',
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('AppointmentCard', () => {
  describe('patient information', () => {
    it('renders the patient name', () => {
      render(<AppointmentCard appointment={base} />)
      expect(screen.getByText(/Alice Martin/)).toBeInTheDocument()
    })

    it('renders the patient email', () => {
      render(<AppointmentCard appointment={base} />)
      expect(screen.getByText(/alice@example\.com/)).toBeInTheDocument()
    })

    it('renders the appointment id prefix (first 8 chars)', () => {
      render(<AppointmentCard appointment={base} />)
      expect(screen.getByText('#abc12345')).toBeInTheDocument()
    })

    it('renders notes when provided', () => {
      render(<AppointmentCard appointment={{ ...base, notes: 'Consultation urgente' }} />)
      expect(screen.getByText('Consultation urgente')).toBeInTheDocument()
    })

    it('does not render notes section when notes is null', () => {
      render(<AppointmentCard appointment={base} />)
      expect(screen.queryByText(/urgente/)).not.toBeInTheDocument()
    })
  })

  describe('doctor name', () => {
    it('renders doctor name with Dr prefix when provided', () => {
      render(<AppointmentCard appointment={base} doctorName="Jean Dupont" />)
      expect(screen.getByText('Dr Jean Dupont')).toBeInTheDocument()
    })

    it('does not render doctor section when doctorName is not provided', () => {
      render(<AppointmentCard appointment={base} />)
      expect(screen.queryByText(/^Dr /)).not.toBeInTheDocument()
    })
  })

  describe('status badge', () => {
    it('shows "En attente" for pending status', () => {
      render(<AppointmentCard appointment={base} />)
      expect(screen.getByText('En attente')).toBeInTheDocument()
    })

    it('shows "Confirmé" for confirmed status', () => {
      render(<AppointmentCard appointment={{ ...base, status: 'confirmed' }} />)
      expect(screen.getByText('Confirmé')).toBeInTheDocument()
    })

    it('shows "Annulé" for cancelled status', () => {
      render(<AppointmentCard appointment={{ ...base, status: 'cancelled' }} />)
      expect(screen.getByText('Annulé')).toBeInTheDocument()
    })
  })

  describe('cancel button', () => {
    it('shows cancel button when onCancel provided and status is pending', () => {
      render(<AppointmentCard appointment={base} onCancel={vi.fn()} />)
      expect(screen.getByRole('button', { name: 'Annuler' })).toBeInTheDocument()
    })

    it('shows cancel button when onCancel provided and status is confirmed', () => {
      render(<AppointmentCard appointment={{ ...base, status: 'confirmed' }} onCancel={vi.fn()} />)
      expect(screen.getByRole('button', { name: 'Annuler' })).toBeInTheDocument()
    })

    it('does not show cancel button for cancelled appointments', () => {
      render(<AppointmentCard appointment={{ ...base, status: 'cancelled' }} onCancel={vi.fn()} />)
      expect(screen.queryByRole('button', { name: 'Annuler' })).not.toBeInTheDocument()
    })

    it('does not show cancel button when onCancel is not provided', () => {
      render(<AppointmentCard appointment={base} />)
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('calls onCancel with the appointment id when clicked', () => {
      const onCancel = vi.fn()
      render(<AppointmentCard appointment={base} onCancel={onCancel} />)
      fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))
      expect(onCancel).toHaveBeenCalledOnce()
      expect(onCancel).toHaveBeenCalledWith(base.id)
    })

    it('shows "Annulation…" and is disabled when cancelling=true', () => {
      render(<AppointmentCard appointment={base} onCancel={vi.fn()} cancelling />)
      const btn = screen.getByRole('button')
      expect(btn).toHaveTextContent('Annulation…')
      expect(btn).toBeDisabled()
    })

    it('is not disabled when cancelling=false', () => {
      render(<AppointmentCard appointment={base} onCancel={vi.fn()} cancelling={false} />)
      expect(screen.getByRole('button')).not.toBeDisabled()
    })
  })

  describe('cancelled appointment appearance', () => {
    it('adds opacity class when status is cancelled', () => {
      const { container } = render(<AppointmentCard appointment={{ ...base, status: 'cancelled' }} />)
      expect(container.firstChild).toHaveClass('opacity-60')
    })

    it('does not add opacity class when status is pending', () => {
      const { container } = render(<AppointmentCard appointment={base} />)
      expect(container.firstChild).not.toHaveClass('opacity-60')
    })
  })
})
