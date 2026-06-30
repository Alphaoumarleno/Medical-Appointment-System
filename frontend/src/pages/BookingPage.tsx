import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useBookingStore } from '@/store/appointmentStore'
import CenterStep    from '@/components/CenterStep'
import SpecialtyStep from '@/components/SpecialtyStep'
import DoctorStep    from '@/components/DoctorStep'
import SlotStep      from '@/components/SlotStep'
import BookingForm   from '@/components/BookingForm'
import type { Step } from '@/types'

const STEPS: Step[] = ['center', 'specialty', 'doctor', 'slot', 'form']
const STEP_LABEL: Record<string, string> = {
  center:    'Centre',
  specialty: 'Spécialité',
  doctor:    'Médecin',
  slot:      'Créneau',
  form:      'Informations',
}

export default function BookingPage() {
  const { currentStep, confirmedAppointment, selectedDoctor, selectedSpecialty, reset } =
    useBookingStore()

  if (currentStep === 'confirm' && confirmedAppointment) {
    const dt = parseISO(confirmedAppointment.appointment_datetime)
    return (
      <div className="max-w-lg mx-auto px-2">
        <div className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-2xl mx-auto mb-4">
            ✓
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Rendez-vous confirmé !</h1>
          <p className="text-gray-600 mb-0.5">
            Dr {selectedDoctor?.full_name}
            {selectedSpecialty && <span> — {selectedSpecialty.name}</span>}
          </p>
          <p className="font-medium text-gray-800 capitalize">
            {format(dt, "EEEE d MMMM yyyy 'à' HH:mm", { locale: fr })}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Confirmation envoyée à{' '}
            <span className="font-medium break-all">{confirmedAppointment.patient_email}</span>
          </p>
          <button
            onClick={reset}
            className="mt-6 px-5 py-2 bg-primary-600 text-white text-sm rounded-lg font-medium hover:bg-primary-700 transition-colors"
          >
            Prendre un autre rendez-vous
          </button>
        </div>
      </div>
    )
  }

  const stepIndex = STEPS.indexOf(currentStep as Step)

  return (
    <div className="max-w-2xl mx-auto">
      {/* Mobile: "Étape X / 5 — Label" */}
      <div className="flex sm:hidden items-center gap-2 mb-6 text-sm">
        <span className="text-xs text-gray-400 font-medium">
          Étape {stepIndex + 1}/{STEPS.length}
        </span>
        <span className="text-gray-300">—</span>
        <span className="font-semibold text-primary-600">{STEP_LABEL[currentStep]}</span>
      </div>

      {/* Desktop: full breadcrumb */}
      <nav className="hidden sm:flex items-center gap-1 mb-8 text-sm">
        {STEPS.map((step, i) => (
          <span key={step} className="flex items-center gap-1">
            {i > 0 && <span className="text-gray-300">›</span>}
            <span
              className={
                i === stepIndex
                  ? 'font-semibold text-primary-600'
                  : i < stepIndex
                  ? 'text-gray-400'
                  : 'text-gray-300'
              }
            >
              {STEP_LABEL[step]}
            </span>
          </span>
        ))}
      </nav>

      {currentStep === 'center'    && <CenterStep />}
      {currentStep === 'specialty' && <SpecialtyStep />}
      {currentStep === 'doctor'    && <DoctorStep />}
      {currentStep === 'slot'      && <SlotStep />}
      {currentStep === 'form'      && <BookingForm />}
    </div>
  )
}
