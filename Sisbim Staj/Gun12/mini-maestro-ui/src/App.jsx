import { useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import DashboardCard from "./components/DashboardCard";
import CustomerForm from "./components/CustomerForm";
import CustomerList from "./components/CustomerList";
import PageTitle from "./components/PageTitle";

const INITIAL_CUSTOMERS = [
  { id: 1, adSoyad: "Zeynep Yılmaz", eposta: "zeynep@example.com", durum: "Aktif" },
  { id: 2, adSoyad: "Ali Kaya", eposta: "ali@example.com", durum: "Aktif" },
  { id: 3, adSoyad: "Mert Demir", eposta: "mert@example.com", durum: "Pasif" }
];

export default function App() {
  const [selectedMenu, setSelectedMenu] = useState("Müşteriler");
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const activeCount = customers.filter((c) => c.durum === "Aktif").length;

  function handleAddCustomer(newCustomer) {
    setCustomers((prev) => [newCustomer, ...prev]);
  }

  function handleToggleStatus(id) {
    setCustomers((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, durum: item.durum === "Aktif" ? "Pasif" : "Aktif" }
          : item
      )
    );
  }

  function handleConfirmDelete(id) {
    setCustomers((prev) => prev.filter((item) => item.id !== id));
    setPendingDeleteId(null);
  }

  return (
    <div className="layout">
      <Header brandName="Mini Maestro" activeSection={selectedMenu} />
      <div className="content">
        <Sidebar
          menuItems={["Özet", "Müşteriler"]}
          selectedMenu={selectedMenu}
          onSelectMenu={setSelectedMenu}
        />
        <main className="main">
          <PageTitle
            title="Müşteri Yönetimi"
            subtitle="Form kontrolü, doğrulama, arama ve silme onayı"
          />

          <div className="cards">
            <DashboardCard label="Toplam Müşteri" value={customers.length} hint="Güncel liste" />
            <DashboardCard label="Aktif Müşteri" value={activeCount} hint="Durum: Aktif" />
          </div>

          <CustomerForm onAddCustomer={handleAddCustomer} />

          <div className="toolbar">
            <input
              type="search"
              className="search-input"
              placeholder="Ad soyad veya e-posta ile ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery("")}>
                Temizle
              </button>
            )}
          </div>

          <CustomerList
            customers={customers}
            searchQuery={searchQuery}
            pendingDeleteId={pendingDeleteId}
            onRequestDelete={(id) => setPendingDeleteId(id)}
            onConfirmDelete={handleConfirmDelete}
            onCancelDelete={() => setPendingDeleteId(null)}
            onToggleStatus={handleToggleStatus}
          />
        </main>
      </div>
    </div>
  );
}
