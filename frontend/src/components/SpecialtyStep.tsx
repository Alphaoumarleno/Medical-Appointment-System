import { useEffect, useState } from 'react'
import { specialtiesApi } from '@/services/api'
import { useBookingStore } from '@/store/appointmentStore'
import type { Specialty } from '@/types'

export default function SpecialtyStep() {
  const [specialties, setSpecialties] = useState<Specialty[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { setSpecialty, setStep, selectedCenter } = useBookingStore()

  useEffect(() => {
    specialtiesApi.list()
      .then(setSpecialties)
      .catch(() => setError('Impossible de charger les spécialités.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-16 text-gray-500">Chargement…</div>
  if (error)   return <div className="text-center py-16 text-red-600">{error}</div>

  return (
    <div>
      <div className="flex items-center gap-2 mb-4 text-sm">
        <button onClick={() => setStep('center')} className="text-primary-600 hover:underline">
          ← Centres
        </button>
        <span className="text-gray-300">/</span>
        <span className="text-gray-500">{selectedCenter?.name}</span>
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Choisissez une spécialité</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {specialties.map((specialty) => (
          <button
            key={specialty.id}
            onClick={() => setSpecialty(specialty)}
            className="w-full text-left p-4 border border-gray-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-colors group"
          >
            <div className="font-medium text-gray-900 group-hover:text-primary-700">{specialty.name}</div>
            {specialty.description && (
              <div className="text-sm text-gray-500 mt-0.5">{specialty.description}</div>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
