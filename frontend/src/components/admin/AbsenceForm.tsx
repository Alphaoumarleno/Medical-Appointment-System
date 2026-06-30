import { useState } from 'react'
import type { FormEvent } from 'react'
import { doctorsApi } from '@/services/api'
import type { Absence, AbsenceReason } from '@/types'

interface Props {
  doctorId:  string
  onCreated: (absence: Absence) => void
}

const REASONS: { value: AbsenceReason; label: string }[] = [
  { value: 'maladie', label: 'Maladie' },
  { value: 'congés',  label: 'Congés'  },
  { value: 'autre',   label: 'Autre'   },
]

export default function AbsenceForm({ doctorId, onCreated }: Props) {
  const [startDate, setStartDate] = useState('')
  const [endDate,   setEndDate]   = useState('')
  const [reason,    setReason]    = useState<AbsenceReason>('maladie')
  const [notes,     setNotes]     = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error,     setError]     = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (endDate < startDate) {
      setError('La date de fin doit être après la date de début.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const absence = await doctorsApi.createAbsence(doctorId, {
        start_date: startDate,
        end_date:   endDate,
        reason,
        notes:      notes || undefined,
      })
      onCreated(absence)
      setStartDate('')
      setEndDate('')
      setNotes('')
    } catch {
      setError("Impossible de créer l'absence.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3"
    >
      <h3 className="text-sm font-semibold text-gray-700">Ajouter une absence</h3>

      {error && (
        <div className="p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Début *</label>
          <input
            type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Fin *</label>
          <input
            type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Motif *</label>
        <select
          value={reason}
          onChange={(e) => setReason(e.target.value as AbsenceReason)}
          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          {REASONS.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
        <input
          value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder="Optionnel…"
          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <button
        type="submit" disabled={submitting}
        className="w-full bg-primary-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
      >
        {submitting ? 'Enregistrement…' : "Ajouter l'absence"}
      </button>
    </form>
  )
}
