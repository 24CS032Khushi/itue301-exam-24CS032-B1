import { useState } from 'react'
import { CalendarDays, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { statusLabels, visitLabels } from '../appointmentDetails'
import AppointmentCard from '../components/AppointmentCard'
import LoadingCards from '../components/LoadingCards'

export default function MyAppointmentsPage({ appointments = [], loading, error, retry, cancel, cancelling, actionMessage }) {
  const [status, setStatus] = useState('All')
  const [visitType, setVisitType] = useState('All')
  const filtered = appointments.filter(appointment =>
    (status === 'All' || appointment.status === status) &&
    (visitType === 'All' || appointment.visitType === visitType)
  )

  function clearFilters() {
    setStatus('All')
    setVisitType('All')
  }

  return (
    <>
      <header className="page-heading heading-with-action">
        <div><h1>My appointments</h1><p className="muted">Keep track of your visits and manage your bookings.</p></div>
        <Link className="button primary" to="/book"><Plus size={17} aria-hidden="true" />Book a visit</Link>
      </header>
      <section className="surface appointment-toolbar" aria-label="Appointment filters">
        <label>Status<select value={status} onChange={event => setStatus(event.target.value)}>
          <option>All</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <label>Visit type<select value={visitType} onChange={event => setVisitType(event.target.value)}>
          <option>All</option>{Object.entries(visitLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        {!loading && !error && <p className="muted results-count" role="status">{filtered.length} {filtered.length === 1 ? 'appointment' : 'appointments'}</p>}
      </section>
      {actionMessage && <p className={'message action-message ' + actionMessage.kind} role={actionMessage.kind === 'error' ? 'alert' : 'status'}>{actionMessage.text}</p>}
      {loading ? <LoadingCards label="Loading your appointments…" /> : error ? (
        <section className="surface empty-state">
          <p className="message error" role="alert">{error}</p>
          <button className="button secondary" type="button" onClick={retry}>Try again</button>
        </section>
      ) : filtered.length ? (
        <div className="appointment-list">
          {filtered.map(item => (
            <fieldset className="card-fieldset" key={item._id} disabled={cancelling === item.appointmentNo}>
              <AppointmentCard appointmentNo={item.appointmentNo} doctorName={item.doctorId?.name || 'Doctor unavailable'} date={item.date} timeSlot={item.timeSlot} visitType={item.visitType} status={item.status} fee={item.fee} onCancel={cancel} />
            </fieldset>
          ))}
        </div>
      ) : (
        <section className="surface empty-state">
          <span className="feature-icon"><CalendarDays size={23} aria-hidden="true" /></span>
          <h2>{appointments.length ? 'No matching appointments' : 'No appointments yet'}</h2>
          <p className="muted">{appointments.length ? 'Try changing your status or visit-type filter.' : 'Once you book a visit, its details will appear here.'}</p>
          {appointments.length ? <button className="button secondary" onClick={clearFilters}>Clear filters</button> : <Link className="button secondary" to="/book">Book an appointment</Link>}
        </section>
      )}
    </>
  )
}
