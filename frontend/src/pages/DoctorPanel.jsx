import { useEffect, useState } from 'react'
import { ClipboardList, Stethoscope } from 'lucide-react'
import { api, apiMessage, bearer } from '../api'
import { useAuth } from '../useAuth'
import { formatDate, formatFee, statusColors, statusLabels, visitLabels } from '../appointmentDetails'
import LoadingCards from '../components/LoadingCards'

const nextStatus = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
}

const actions = {
  'checked-in': 'Check in',
  'in-consultation': 'Start consultation',
  completed: 'Complete visit',
}

export default function DoctorPanel() {
  const { token, logout } = useAuth()
  const [doctor, setDoctor] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [pending, setPending] = useState('')
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    const request = new AbortController()
    api.get('/appointments/doctor', { ...bearer(token), signal: request.signal })
      .then(({ data }) => {
        if (request.signal.aborted) return
        setDoctor(data.doctor)
        setAppointments(data.appointments)
      })
      .catch(error => {
        if (request.signal.aborted) return
        if (error.response?.status === 401) logout()
        else setLoadError(apiMessage(error, 'Unable to load your doctor panel. Please try again.'))
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false)
      })
    return () => request.abort()
  }, [token, logout, attempt])

  function retry() {
    setLoadError('')
    setLoading(true)
    setAttempt(value => value + 1)
  }

  async function update(id, path, body, onSuccess) {
    if (pending) return
    setPending(id)
    setFeedback(null)
    try {
      const { data } = await api.patch(path, body, bearer(token))
      setFeedback({ text: onSuccess(data), kind: 'success' })
    } catch (error) {
      if (error.response?.status === 401) logout()
      else setFeedback({ text: apiMessage(error, 'Unable to save the change. Please try again.'), kind: 'error' })
    } finally {
      setPending('')
    }
  }

  function toggleAvailability() {
    update('availability', '/doctors/' + doctor._id, undefined, data => {
      setDoctor(data.doctor)
      return data.doctor.isAvailable ? 'You are accepting bookings.' : 'New bookings are paused.'
    })
  }

  function advance(appointment, status) {
    update(appointment._id, '/appointments/' + appointment._id + '/status', { status }, data => {
      setAppointments(current => current.map(item => item._id === appointment._id
        ? { ...item, status: data.appointment.status } : item))
      return 'Appointment updated to ' + statusLabels[data.appointment.status].toLowerCase() + '.'
    })
  }

  return (
    <>
      <header className="page-heading"><h1>Doctor Panel</h1><p className="muted">Manage your appointments and booking availability.</p></header>
      {loading && <LoadingCards label="Loading your doctor profile and appointments…" />}
      {loadError && (
        <section className="surface empty-state">
          <p className="message error" role="alert">{loadError}</p>
          <button type="button" className="button secondary" onClick={retry}>Try again</button>
        </section>
      )}
      {doctor && (
        <>
          <section className="surface appointment-card heading-with-action" aria-label="Doctor profile">
            <div className="appointment-doctor">
              <span className="feature-icon"><Stethoscope size={20} aria-hidden="true" /></span>
              <div><h2>{doctor.name}</h2><p className="muted">{doctor.specialization} · {doctor.isAvailable ? 'Accepting bookings' : 'Bookings paused'}</p></div>
            </div>
            <button type="button" className="button secondary" disabled={Boolean(pending)} onClick={toggleAvailability}>
              {pending === 'availability' ? 'Saving…' : doctor.isAvailable ? 'Pause bookings' : 'Accept bookings'}
            </button>
          </section>
          <h2 className="page-heading">Received appointments</h2>
          {feedback && <p className={'message action-message ' + feedback.kind} role={feedback.kind === 'error' ? 'alert' : 'status'}>{feedback.text}</p>}
          {appointments.length ? (
            <div className="appointment-list">
              {appointments.map(item => {
                const next = nextStatus[item.status]
                return (
                  <article className="surface appointment-card" key={item._id}>
                    <div className="appointment-top">
                      <div><h3>{item.patientId?.name || 'Patient unavailable'}</h3><p className="muted appointment-number">{item.appointmentNo}</p></div>
                      <span className={'status-pill ' + statusColors[item.status]}>{statusLabels[item.status]}</span>
                    </div>
                    <dl className="visit-details">
                      <div><dt>Date</dt><dd>{formatDate(item.date)}</dd></div>
                      <div><dt>Time</dt><dd>{item.timeSlot}</dd></div>
                      <div><dt>Visit type</dt><dd>{visitLabels[item.visitType]}</dd></div>
                      <div><dt>Fee</dt><dd>{formatFee(item.fee)}</dd></div>
                    </dl>
                    {next && <div className="appointment-actions"><button type="button" className="button primary" disabled={Boolean(pending)} onClick={() => advance(item, next)}>{pending === item._id ? 'Saving…' : actions[next]}</button></div>}
                  </article>
                )
              })}
            </div>
          ) : (
            <section className="surface empty-state">
              <span className="feature-icon"><ClipboardList size={23} aria-hidden="true" /></span>
              <h2>No appointments yet</h2>
              <p className="muted">Visits booked with you will appear here.</p>
            </section>
          )}
        </>
      )}
    </>
  )
}
