import { useEffect, useState } from 'react'
import { centersApi } from '@/services/api'
import { useBookingStore } from '@/store/appointmentStore'
import type { MedicalCenter } from '@/types'

export default function CenterStep() {
  const [centers, setCenters] = useState<MedicalCenter[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { setCenter } = useBookingStore()

  useEffect(() => {
    centersApi.list()
      .then(setCenters)
      .catch(() => setError('Impossible de charger les centres médicaux.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-16 text-gray-500">Chargement…</div>
  if (error)   return <div className="text-center py-16 text-red-600">{error}</div>

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Choisissez un centre médical</h2>
      <div className="grid gap-3">
        {centers.map((center) => (
          <button
            key={center.id}
            onClick={() => setCenter(center)}
            className="w-full text-left p-4 border border-gray-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-colors group"
          >
            <div className="font-medium text-gray-900 group-hover:text-primary-700">{center.name}</div>
            <div className="text-sm text-gray-500 mt-0.5">{center.address}</div>
            {center.contact && <div className="text-xs text-gray-400 mt-0.5">{center.contact}</div>}
          </button>
        ))}
      </div>
    </div>
  )
}
