import { CalendarDays, Clock3, Stethoscope } from 'lucide-react'
import { formatDate, formatFee, statusLabels, visitLabels } from '../appointmentDetails'

const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'slate',
}

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <article className="surface appointment-card">
      <div className="appointment-top">
        <div className="appointment-doctor">
          <span className="feature-icon"><Stethoscope size={20} aria-hidden="true" /></span>
          <div><h2>{doctorName}</h2><p className="muted appointment-number">{appointmentNo}</p></div>
        </div>
        <span className={'status-pill ' + statusColors[status]}>{statusLabels[status]}</span>
      </div>
      <dl className="visit-details">
        <div><dt><CalendarDays size={15} aria-hidden="true" /> Date</dt><dd>{formatDate(date)}</dd></div>
        <div><dt><Clock3 size={15} aria-hidden="true" /> Time</dt><dd>{timeSlot}</dd></div>
        <div><dt>Visit type</dt><dd>{visitLabels[visitType]} {visitType === 'video' && <span className="video-tag">VIDEO</span>}</dd></div>
        <div><dt>Fee</dt><dd>{formatFee(fee)}</dd></div>
      </dl>
      {status === 'booked' && (
        <div className="appointment-actions">
          <button className="button secondary cancel-button" type="button" aria-label={'Cancel appointment with ' + doctorName + ' on ' + formatDate(date) + ' at ' + timeSlot} onClick={() => onCancel(appointmentNo)}>Cancel</button>
        </div>
      )}
    </article>
  )
}
