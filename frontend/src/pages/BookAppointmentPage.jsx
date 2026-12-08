import { useEffect, useState } from 'react'
import { ArrowRight, CalendarCheck, CheckCircle2, Stethoscope, Video } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDate, formatFee, timeSlots, visitLabels } from '../appointmentDetails'
import LoadingCards from '../components/LoadingCards'
import { api, apiMessage, bearer } from '../api'
import { useAuth } from '../useAuth'

export default function BookAppointmentPage() {
  const { token, logout } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [directoryError, setDirectoryError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [today] = useState(() => new Date().toISOString().slice(0, 10))

  useEffect(() => {
    const request = new AbortController()
    api.get('/doctors', { signal: request.signal })
      .then(({ data }) => {
        if (!request.signal.aborted) setDoctors(data.doctors)
      })
      .catch(() => {
        if (!request.signal.aborted) setDirectoryError('Unable to load the doctor directory. Please try again.')
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false)
      })
    return () => request.abort()
  }, [attempt])

  function retry() {
    setDirectoryError('')
    setLoading(true)
    setAttempt(value => value + 1)
  }

  const doctor = doctors.find(item => item._id === doctorId && item.isAvailable)
  const fee = doctor && (visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee)

  function change(setValue, value) {
    setValue(value)
    setError('')
    setConfirmation('')
  }

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    if (!doctor || !date || date < new Date().toISOString().slice(0, 10) || !timeSlots.includes(timeSlot)) {
      setError('Choose an available doctor, a date and a time slot.')
      return
    }

    setSaving(true)
    setError('')
    setConfirmation('')
    try {
      const { data } = await api.post('/appointments', { doctorId, date, timeSlot, visitType }, bearer(token))
      setConfirmation(data.appointment.appointmentNo)
      setTimeSlot('')
    } catch (failure) {
      if (failure.response?.status === 401) logout()
      else setError(apiMessage(failure, 'Unable to book your appointment. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <header className="page-heading"><h1>Book an appointment</h1><p className="muted">Choose your doctor, then pick a time and how you’d like to meet.</p></header>
      <form className="booking-layout" onSubmit={submit}>
        <div className="booking-fields">
          <fieldset className="surface form-section" disabled={saving}>
            <legend className="sr-only">Choose a doctor</legend>
            <h2>Choose a doctor</h2>
            {loading ? <LoadingCards label="Loading doctors…" /> : directoryError ? (
              <div className="inline-feedback"><p className="message error" role="alert">{directoryError}</p><button type="button" className="button secondary" onClick={retry}>Try again</button></div>
            ) : doctors.length ? (
              <div className="doctor-list">
                {doctors.map(item => (
                  <label key={item._id} className="choice doctor-option">
                    <input type="radio" name="doctor" value={item._id} checked={doctorId === item._id} disabled={!item.isAvailable} onChange={() => change(setDoctorId, item._id)} />
                    <span className="doctor-option-content">
                      <span className="feature-icon"><Stethoscope size={20} aria-hidden="true" /></span>
                      <span className="choice-copy"><strong>{item.name}</strong><small>{item.specialization}</small></span>
                      <span className="doctor-fee">{item.isAvailable ? formatFee(item.consultationFee) : 'Unavailable'}</span>
                      <span className="radio-mark" aria-hidden="true" />
                    </span>
                  </label>
                ))}
              </div>
            ) : <p className="muted">No doctors are listed at the moment.</p>}
          </fieldset>
          <fieldset className="surface form-section" disabled={saving}>
            <legend className="sr-only">Visit details</legend>
            <h2>Visit details</h2>
            <label className="date-control">Appointment date<input type="date" min={today} required value={date} onChange={event => change(setDate, event.target.value)} /></label>
            <div role="group" aria-labelledby="slots-label">
              <p id="slots-label" className="control-label">Time slot</p>
              <div className="slot-grid">
                {timeSlots.map(slot => (
                  <label className="choice" key={slot}>
                    <input type="radio" name="timeSlot" value={slot} checked={timeSlot === slot} onChange={() => change(setTimeSlot, slot)} />
                    <span className="slot-option">{slot}</span>
                  </label>
                ))}
              </div>
            </div>
            <div role="group" aria-labelledby="visit-label">
              <p id="visit-label" className="control-label">Visit type</p>
              <div className="visit-toggle">
                {Object.entries(visitLabels).map(([value, label]) => (
                  <label className="choice" key={value}>
                    <input type="radio" name="visitType" value={value} checked={visitType === value} onChange={() => change(setVisitType, value)} />
                    <span className="slot-option">{value === 'video' ? <Video size={17} aria-hidden="true" /> : <Stethoscope size={17} aria-hidden="true" />}{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </fieldset>
        </div>
        <aside className="surface booking-summary" aria-labelledby="summary-title">
          <span className="feature-icon"><CalendarCheck size={22} aria-hidden="true" /></span>
          <h2 id="summary-title">Booking summary</h2>
          <dl className="summary-list">
            <div><dt>Doctor</dt><dd>{doctor?.name || 'Choose a doctor'}</dd></div>
            <div><dt>Date</dt><dd>{date ? formatDate(date) : 'Choose a date'}</dd></div>
            <div><dt>Time</dt><dd>{timeSlot || 'Choose a slot'}</dd></div>
            <div><dt>Visit type</dt><dd>{visitLabels[visitType]}</dd></div>
          </dl>
          <p className="payable">Payable fee: <strong>{doctor ? formatFee(fee) : '—'}</strong></p>
          {visitType === 'video' && <p className="summary-note">Video visits cost 80% of the clinic fee.</p>}
          {error && <p className="message error" role="alert">{error}</p>}
          {confirmation && (
            <div className="booking-success">
              <p className="message success" role="status"><CheckCircle2 size={17} aria-hidden="true" /> Appointment booked<br /><strong>{confirmation}</strong></p>
              <Link className="text-button" to="/my-appointments">View my appointments</Link>
            </div>
          )}
          <button className="button primary" disabled={saving || loading || !doctors.some(item => item.isAvailable)}>{saving ? 'Booking…' : 'Confirm booking'}<ArrowRight size={17} aria-hidden="true" /></button>
        </aside>
      </form>
    </>
  )
}
