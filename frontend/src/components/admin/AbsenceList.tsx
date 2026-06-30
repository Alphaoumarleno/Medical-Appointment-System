import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import clsx from 'clsx'
import type { Absence } from '@/types'

interface Props {
  absences: Absence[]
  loading:  boolean
}

const REASON_LABEL: Record<string, string> = {
  maladie: 'Maladie',
  'congés': 'Congés',
  autre:   'Autre',
}

const REASON_CLASS: Record<string, string> = {
  maladie: 'bg-red-50  text-red-700  border-red-200',
  'congés': 'bg-blue-50 text-blue-700 border-blue-200',
  autre:   'bg-gray-100 text-gray-600 border-gray-200',
}

export default function AbsenceList({ absences, loading }: Props) {
  if (loading) {
    return <div className="text-center py-8 text-gray-400 text-sm">Chargement…</div>
  }

  if (absences.length === 0) {
    return <p className="text-center py-8 text-gray-400 text-sm">Aucune absence enregistrée.</p>
  }

  return (
    <div className="space-y-2">
      {[...absences]
        .sort((a, b) => b.start_date.localeCompare(a.start_date))
        .map((absence) => (
          <div key={absence.id} className="border border-gray-200 rounded-lg p-3 bg-white">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={clsx(
                  'text-xs font-medium px-2 py-0.5 rounded-full border',
                  REASON_CLASS[absence.reason] ?? 'bg-gray-100 text-gray-600 border-gray-200',
                )}
              >
                {REASON_LABEL[absence.reason] ?? absence.reason}
              </span>
              <span className="text-sm text-gray-700">
                {format(parseISO(absence.start_date), 'd MMM yyyy', { locale: fr })}
                {' — '}
                {format(parseISO(absence.end_date), 'd MMM yyyy', { locale: fr })}
              </span>
              {absence.notes && (
                <span className="text-xs text-gray-400 italic">{absence.notes}</span>
              )}
            </div>
          </div>
        ))}
    </div>
  )
}
