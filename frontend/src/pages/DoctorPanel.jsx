import { ClipboardList } from 'lucide-react'

export default function DoctorPanel() {
  return (
    <>
      <header className="page-heading"><h1>Doctor Panel</h1><p className="muted">Manage patient visits from your clinical workspace.</p></header>
      <section className="surface empty-state">
        <span className="feature-icon"><ClipboardList size={23} aria-hidden="true" /></span>
        <h2>Appointment status updates</h2>
        <p className="muted">This panel is reserved for updating the progress of patient visits.</p>
      </section>
    </>
  )
}
