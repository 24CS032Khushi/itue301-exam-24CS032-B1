export default function LoadingCards({ label }) {
  return (
    <div role="status" className="loading-cards">
      <p className="muted">{label}</p>
      <div className="surface skeleton" aria-hidden="true"><span /><span /><span /></div>
      <div className="surface skeleton" aria-hidden="true"><span /><span /><span /></div>
    </div>
  )
}
