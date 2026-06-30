import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import clsx from 'clsx'
import type { Appointment } from '@/types'

interface Props {
  appointment: Appointment
  doctorName?: string
  onCancel?:   (id: string) => void
  cancelling?: boolean
}

const STATUS_LABEL: Record<string, string> = {
  pending:   'En attente',
  confirmed: 'Confirmé',
  cancelled: 'Annulé',
}

const STATUS_CLASS: Record<string, string> = {
  pending:   'bg-yellow-50 text-yellow-700 border-yellow-200',
  confirmed: 'bg-green-50  text-green-700  border-green-200',
  cancelled: 'bg-gray-100  text-gray-500   border-gray-200',
}

export default function AppointmentCard({ appointment, doctorName, onCancel, cancelling }: Props) {
  const dt        = parseISO(appointment.appointment_datetime)
  const cancelled = appointment.status === 'cancelled'

  return (
    <div
      className={clsx(
        'border rounded-xl p-4 transition-opacity',
        cancelled ? 'border-gray-200 bg-gray-50 opacity-60' : 'border-gray-200 bg-white',
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span
              className={clsx(
                'text-xs font-medium px-2 py-0.5 rounded-full border',
                STATUS_CLASS[appointment.status] ?? 'bg-gray-100 text-gray-600 border-gray-200',
              )}
            >
              {STATUS_LABEL[appointment.status] ?? appointment.status}
            </span>
            <span className="text-xs text-gray-400">#{appointment.id.slice(0, 8)}</span>
          </div>
          <p className="font-medium text-gray-900 capitalize">
            {format(dt, "EEEE d MMMM yyyy 'à' HH:mm", { locale: fr })}
          </p>
          {doctorName && (
            <p className="text-sm text-gray-600 mt-0.5">Dr {doctorName}</p>
          )}
          <p className="text-sm text-gray-500 mt-0.5">
            {appointment.patient_name} · {appointment.patient_email}
          </p>
          {appointment.notes && (
            <p className="text-xs text-gray-400 mt-1 italic">{appointment.notes}</p>
          )}
        </div>

        {onCancel && !cancelled && (
          <button
            onClick={() => onCancel(appointment.id)}
            disabled={cancelling}
            className="shrink-0 text-xs text-red-500 hover:text-red-700 disabled:opacity-50 transition-colors"
          >
            {cancelling ? 'Annulation…' : 'Annuler'}
          </button>
        )}
      </div>
    </div>
  )
}
