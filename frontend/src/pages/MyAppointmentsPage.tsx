import { useState } from 'react'
import type { FormEvent } from 'react'
import { appointmentsApi } from '@/services/api'
import AppointmentCard from '@/components/AppointmentCard'
import type { Appointment } from '@/types'

export default function MyAppointmentsPage() {
  const [email,       setEmail]       = useState('')
  const [appointments, setAppointments] = useState<Appointment[] | null>(null)
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState<string | null>(null)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const data = await appointmentsApi.listByPatient(email)
      setAppointments(
        data.sort((a, b) => b.appointment_datetime.localeCompare(a.appointment_datetime)),
      )
    } catch {
      setError('Impossible de récupérer les rendez-vous.')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (id: string) => {
    setCancellingId(id)
    setError(null)
    try {
      const updated = await appointmentsApi.cancel(id)
      setAppointments((prev) => prev?.map((a) => (a.id === id ? updated : a)) ?? null)
    } catch {
      setError("Impossible d'annuler ce rendez-vous.")
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Mes rendez-vous</h1>

      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <input
          type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="Votre adresse email"
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
        <button
          type="submit" disabled={loading}
          className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
        >
          {loading ? '…' : 'Rechercher'}
        </button>
      </form>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {appointments !== null && (
        appointments.length === 0 ? (
          <p className="text-center text-gray-500 py-16">
            Aucun rendez-vous trouvé pour cet email.
          </p>
        ) : (
          <div className="space-y-3">
            {appointments.map((appt) => (
              <AppointmentCard
                key={appt.id}
                appointment={appt}
                onCancel={handleCancel}
                cancelling={cancellingId === appt.id}
              />
            ))}
          </div>
        )
      )}
    </div>
  )
}
