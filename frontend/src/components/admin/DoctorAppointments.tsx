import { useState } from 'react'
import { appointmentsApi } from '@/services/api'
import AppointmentCard from '@/components/AppointmentCard'
import type { Appointment } from '@/types'

interface Props {
  appointments: Appointment[]
  loading:      boolean
  doctorName:   string
  onCancelled:  (updated: Appointment) => void
}

export default function DoctorAppointments({ appointments, loading, doctorName, onCancelled }: Props) {
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [error,        setError]        = useState<string | null>(null)

  const handleCancel = async (id: string) => {
    setCancellingId(id)
    setError(null)
    try {
      const updated = await appointmentsApi.cancel(id)
      onCancelled(updated)
    } catch {
      setError("Impossible d'annuler ce rendez-vous.")
    } finally {
      setCancellingId(null)
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-gray-400 text-sm">Chargement…</div>
  }

  if (appointments.length === 0) {
    return <p className="text-center py-8 text-gray-400 text-sm">Aucun rendez-vous.</p>
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}
      {[...appointments]
        .sort((a, b) => b.appointment_datetime.localeCompare(a.appointment_datetime))
        .map((appt) => (
          <AppointmentCard
            key={appt.id}
            appointment={appt}
            doctorName={doctorName}
            onCancel={handleCancel}
            cancelling={cancellingId === appt.id}
          />
        ))}
    </div>
  )
}
