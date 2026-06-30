import { useEffect, useState } from 'react'
import { format, addDays, startOfToday, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { doctorsApi } from '@/services/api'
import { useBookingStore } from '@/store/appointmentStore'
import type { Slot } from '@/types'

export default function SlotStep() {
  const [slots, setSlots] = useState<Slot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [weekOffset, setWeekOffset] = useState(0)
  const { setSlot, setStep, selectedDoctor, selectedSpecialty } = useBookingStore()

  const today     = startOfToday()
  const startDate = addDays(today, weekOffset * 7)
  const endDate   = addDays(startDate, 6)

  useEffect(() => {
    if (!selectedDoctor) return
    setLoading(true)
    setError(null)
    doctorsApi
      .slots(selectedDoctor.id, format(startDate, 'yyyy-MM-dd'), format(endDate, 'yyyy-MM-dd'))
      .then(setSlots)
      .catch(() => setError('Impossible de charger les créneaux.'))
      .finally(() => setLoading(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDoctor, weekOffset])

  const byDay = slots
    .filter((s) => s.available)
    .reduce<Record<string, Slot[]>>((acc, slot) => {
      const day = slot.datetime.slice(0, 10)
      ;(acc[day] ??= []).push(slot)
      return acc
    }, {})

  return (
    <div>
      <div className="flex items-center gap-2 mb-4 text-sm">
        <button onClick={() => setStep('doctor')} className="text-primary-600 hover:underline">
          ← Dr {selectedDoctor?.full_name}
        </button>
        <span className="text-gray-300">/</span>
        <span className="text-gray-500">{selectedSpecialty?.name}</span>
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Choisissez un créneau</h2>

      <div className="flex items-center justify-between gap-2 mb-5">
        <button
          disabled={weekOffset <= 0}
          onClick={() => setWeekOffset((w) => w - 1)}
          className="shrink-0 px-2 sm:px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-30 hover:bg-gray-50 transition-colors"
        >
          <span className="sm:hidden">←</span>
          <span className="hidden sm:inline">← Précédente</span>
        </button>
        <span className="text-xs sm:text-sm font-medium text-gray-700 text-center">
          {format(startDate, 'd MMM', { locale: fr })} – {format(endDate, 'd MMM yyyy', { locale: fr })}
        </span>
        <button
          onClick={() => setWeekOffset((w) => w + 1)}
          className="shrink-0 px-2 sm:px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <span className="sm:hidden">→</span>
          <span className="hidden sm:inline">Suivante →</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Chargement…</div>
      ) : error ? (
        <div className="text-center py-12 text-red-600">{error}</div>
      ) : Object.keys(byDay).length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          Aucun créneau disponible cette semaine.
        </div>
      ) : (
        <div className="space-y-5">
          {Object.entries(byDay)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([day, daySlots]) => (
              <div key={day}>
                <h3 className="text-sm font-medium text-gray-600 mb-2 capitalize">
                  {format(parseISO(day), 'EEEE d MMMM', { locale: fr })}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {daySlots
                    .sort((a, b) => a.datetime.localeCompare(b.datetime))
                    .map((slot) => (
                      <button
                        key={slot.datetime}
                        onClick={() => setSlot(slot)}
                        className="px-3 py-1.5 border border-primary-300 text-primary-700 rounded-lg text-sm font-medium hover:bg-primary-50 hover:border-primary-500 transition-colors"
                      >
                        {format(parseISO(slot.datetime), 'HH:mm')}
                      </button>
                    ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
