import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import clsx from 'clsx'
import { useAuthStore } from '@/store/authStore'
import { doctorsApi, appointmentsApi } from '@/services/api'
import type { Doctor, Absence, Appointment } from '@/types'
import AbsenceForm        from '@/components/admin/AbsenceForm'
import AbsenceList        from '@/components/admin/AbsenceList'
import DoctorAppointments from '@/components/admin/DoctorAppointments'

type AdminTab = 'absences' | 'appointments'

export default function AdminPage() {
  const { token } = useAuthStore()

  const [doctors,       setDoctors]       = useState<Doctor[]>([])
  const [loadingDoctors,setLoadingDoctors]= useState(true)
  const [search,        setSearch]        = useState('')

  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [showDetail,     setShowDetail]     = useState(false)  // mobile panel toggle
  const [activeTab,      setActiveTab]      = useState<AdminTab>('absences')

  const [absences,        setAbsences]       = useState<Absence[]>([])
  const [loadingAbsences, setLoadingAbsences]= useState(false)
  const [appointments,    setAppointments]   = useState<Appointment[]>([])
  const [loadingAppts,    setLoadingAppts]   = useState(false)

  useEffect(() => {
    doctorsApi.list().then(setDoctors).finally(() => setLoadingDoctors(false))
  }, [])

  useEffect(() => {
    if (!selectedDoctor) return
    setLoadingAbsences(true)
    setLoadingAppts(true)
    doctorsApi.absences(selectedDoctor.id)
      .then(setAbsences)
      .finally(() => setLoadingAbsences(false))
    appointmentsApi.listByDoctor(selectedDoctor.id)
      .then(setAppointments)
      .finally(() => setLoadingAppts(false))
  }, [selectedDoctor])

  if (!token) return <Navigate to="/login" replace />

  const filtered = doctors.filter((d) =>
    d.full_name.toLowerCase().includes(search.toLowerCase()),
  )

  const selectDoctor = (doctor: Doctor) => {
    setSelectedDoctor(doctor)
    setShowDetail(true)
    setActiveTab('absences')
    setAbsences([])
    setAppointments([])
  }

  const backToList = () => setShowDetail(false)

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Administration</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">

        {/* ── Doctor list ── hidden on mobile when detail is open */}
        <div
          className={clsx(
            'md:col-span-1 bg-white border border-gray-200 rounded-xl overflow-hidden',
            showDetail && selectedDoctor ? 'hidden md:block' : 'block',
          )}
        >
          <div className="p-3 border-b border-gray-100">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un médecin…"
              className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="divide-y divide-gray-100 max-h-[60vh] md:max-h-[520px] overflow-y-auto">
            {loadingDoctors ? (
              <p className="text-center py-10 text-gray-400 text-sm">Chargement…</p>
            ) : filtered.length === 0 ? (
              <p className="text-center py-10 text-gray-400 text-sm">Aucun résultat.</p>
            ) : (
              filtered.map((doctor) => (
                <button
                  key={doctor.id}
                  onClick={() => selectDoctor(doctor)}
                  className={clsx(
                    'w-full text-left px-4 py-3 text-sm transition-colors',
                    selectedDoctor?.id === doctor.id
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50',
                  )}
                >
                  Dr {doctor.full_name}
                </button>
              ))
            )}
          </div>
        </div>

        {/* ── Detail panel ── */}
        <div
          className={clsx(
            'md:col-span-2',
            showDetail && selectedDoctor ? 'block' : 'hidden md:block',
          )}
        >
          {!selectedDoctor ? (
            <div className="flex items-center justify-center h-64 text-gray-400 text-sm border border-dashed border-gray-200 rounded-xl">
              Sélectionnez un médecin dans la liste
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              {/* Mobile back button */}
              <div className="md:hidden px-4 pt-3">
                <button
                  onClick={backToList}
                  className="text-sm text-primary-600 hover:underline"
                >
                  ← Retour aux médecins
                </button>
              </div>

              <div className="px-5 py-4 border-b border-gray-100">
                <p className="font-semibold text-gray-900">Dr {selectedDoctor.full_name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{selectedDoctor.email}</p>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-gray-100">
                {([
                  ['absences',     'Absences'],
                  ['appointments', 'Rendez-vous'],
                ] as [AdminTab, string][]).map(([tab, label]) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={clsx(
                      'flex-1 sm:flex-none px-5 py-2.5 text-sm font-medium border-b-2 transition-colors',
                      activeTab === tab
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="p-4 sm:p-5">
                {activeTab === 'absences' && (
                  <div className="space-y-4">
                    <AbsenceForm
                      doctorId={selectedDoctor.id}
                      onCreated={(a) => setAbsences((prev) => [a, ...prev])}
                    />
                    <AbsenceList absences={absences} loading={loadingAbsences} />
                  </div>
                )}
                {activeTab === 'appointments' && (
                  <DoctorAppointments
                    appointments={appointments}
                    loading={loadingAppts}
                    doctorName={selectedDoctor.full_name}
                    onCancelled={(updated) =>
                      setAppointments((prev) =>
                        prev.map((a) => (a.id === updated.id ? updated : a)),
                      )
                    }
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
