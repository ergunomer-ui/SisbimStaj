import { useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import DashboardCard from "./components/DashboardCard";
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

  const activeCount = customers.filter((c) => c.durum === "Aktif").length;

  function handleToggleStatus(id) {
    setCustomers((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, durum: item.durum === "Aktif" ? "Pasif" : "Aktif" }
          : item
      )
    );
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
            title="Müşteri Paneli"
            subtitle="React + Vite bileşen, props ve state yapısı"
          />
          <div className="cards">
            <DashboardCard label="Toplam Müşteri" value={customers.length} hint="Kayıtlı liste" />
            <DashboardCard label="Aktif Müşteri" value={activeCount} hint="Durum: Aktif" />
          </div>
          <CustomerList customers={customers} onToggleStatus={handleToggleStatus} />
        </main>
      </div>
    </div>
  );
}
