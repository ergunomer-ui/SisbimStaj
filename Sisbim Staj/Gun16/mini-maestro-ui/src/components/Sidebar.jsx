export default function Sidebar({ menuItems, selectedMenu, onSelectMenu }) {
  return (
    <aside className="sidebar">
      <nav>
        {menuItems.map((item) => (
          <button
            key={item}
            type="button"
            className={selectedMenu === item ? "active" : ""}
            onClick={() => onSelectMenu(item)}
          >
            {item}
          </button>
        ))}
      </nav>
    </aside>
  );
}
