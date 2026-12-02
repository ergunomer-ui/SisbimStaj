export default function StatusBadge({ status }) {
  const isActive = status === "Aktif";
  return (
    <span className={`badge ${isActive ? "badge--active" : "badge--passive"}`}>
      {status}
    </span>
  );
}
