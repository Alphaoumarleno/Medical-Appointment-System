import { useState } from 'react'
import type { FormEvent } from 'react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { appointmentsApi } from '@/services/api'
import { useBookingStore } from '@/store/appointmentStore'

export default function BookingForm() {
  const { selectedDoctor, selectedSlot, selectedSpecialty, setConfirmed, setStep } =
    useBookingStore()

  const [name,     setName]     = useState('')
  const [email,    setEmail]    = useState('')
  const [phone,    setPhone]    = useState('')
  const [notes,    setNotes]    = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error,    setError]    = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!selectedDoctor || !selectedSlot) return
    setSubmitting(true)
    setError(null)
    try {
      const appointment = await appointmentsApi.create({
        doctor_id:            selectedDoctor.id,
        patient_name:         name,
        patient_email:        email,
        patient_phone:        phone || undefined,
        appointment_datetime: selectedSlot.datetime,
        notes:                notes || undefined,
      })
      setConfirmed(appointment)
    } catch {
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  const formattedSlot = selectedSlot
    ? format(parseISO(selectedSlot.datetime), "EEEE d MMMM yyyy 'à' HH:mm", { locale: fr })
    : ''

  return (
    <div>
      <div className="flex items-center gap-2 mb-4 text-sm">
        <button onClick={() => setStep('slot')} className="text-primary-600 hover:underline">
          ← Créneaux
        </button>
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-1">Vos informations</h2>

      <div className="mb-6 p-3 bg-primary-50 border border-primary-100 rounded-lg text-sm text-primary-800">
        <span className="font-medium">Dr {selectedDoctor?.full_name}</span>
        {selectedSpecialty && <span> — {selectedSpecialty.name}</span>}
        <br />
        <span className="capitalize">{formattedSlot}</span>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet *</label>
          <input
            required value={name} onChange={(e) => setName(e.target.value)}
            placeholder="Jean Dupont"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
          <input
            type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="jean.dupont@email.com"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
          <input
            type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
            placeholder="06 12 34 56 78"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optionnel)</label>
          <textarea
            value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
            placeholder="Motif de consultation…"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          />
        </div>
        <button
          type="submit" disabled={submitting}
          className="w-full bg-primary-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
        >
          {submitting ? 'Réservation en cours…' : 'Confirmer le rendez-vous'}
        </button>
      </form>
    </div>
  )
}
