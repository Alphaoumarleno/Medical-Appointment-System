import { useEffect, useState } from 'react'
import { doctorsApi } from '@/services/api'
import { useBookingStore } from '@/store/appointmentStore'
import type { Doctor } from '@/types'

export default function DoctorStep() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { setDoctor, setStep, selectedCenter, selectedSpecialty } = useBookingStore()

  useEffect(() => {
    doctorsApi
      .list({ center_id: selectedCenter?.id, specialty_id: selectedSpecialty?.id })
      .then(setDoctors)
      .catch(() => setError('Impossible de charger les médecins.'))
      .finally(() => setLoading(false))
  }, [selectedCenter, selectedSpecialty])

  if (loading) return <div className="text-center py-16 text-gray-500">Chargement…</div>
  if (error)   return <div className="text-center py-16 text-red-600">{error}</div>

  return (
    <div>
      <div className="flex items-center gap-2 mb-4 text-sm">
        <button onClick={() => setStep('center')} className="text-primary-600 hover:underline">
          ← Centres
        </button>
        <span className="text-gray-300">/</span>
        <button onClick={() => setStep('specialty')} className="text-primary-600 hover:underline">
          {selectedSpecialty?.name}
        </button>
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Choisissez un médecin</h2>
      {doctors.length === 0 ? (
        <p className="text-center py-16 text-gray-500">
          Aucun médecin disponible pour cette sélection.
        </p>
      ) : (
        <div className="grid gap-3">
          {doctors.map((doctor) => (
            <button
              key={doctor.id}
              onClick={() => setDoctor(doctor)}
              className="w-full text-left p-4 border border-gray-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-colors group"
            >
              <div className="font-medium text-gray-900 group-hover:text-primary-700">
                Dr {doctor.full_name}
              </div>
              <div className="text-sm text-gray-500 mt-0.5">{doctor.email}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
