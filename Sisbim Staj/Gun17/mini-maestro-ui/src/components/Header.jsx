export default function Header({ brandName, activeSection }) {
  return (
    <header className="header">
      <strong>{brandName}</strong>
      <span>Aktif Görünüm: {activeSection}</span>
    </header>
  );
}
