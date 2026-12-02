export default function DashboardCard({ label, value, hint }) {
  return (
    <div className="card">
      <span className="card__label">{label}</span>
      <strong className="card__value">{value}</strong>
      {hint && <small className="card__hint">{hint}</small>}
    </div>
  );
}
