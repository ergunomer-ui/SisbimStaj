import { useEffect, useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import DashboardCard from "./components/DashboardCard";
import CustomerForm from "./components/CustomerForm";
import CustomerList from "./components/CustomerList";
import PageTitle from "./components/PageTitle";
import { getCustomers, createCustomer } from "./services/customerApi";

export default function App() {
  const [selectedMenu, setSelectedMenu] = useState("Müşteriler");
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  async function loadCustomers() {
    setIsLoading(true);
    setApiError("");
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (err) {
      setApiError(err.message || "Müşteri listesi alınamadı.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  const activeCount = customers.filter((c) => c.durum === "Aktif").length;

  async function handleAddCustomer(newCustomerPayload) {
    setIsSubmitting(true);
    setApiError("");
    try {
      const created = await createCustomer(newCustomerPayload);
      setCustomers((prev) => [created, ...prev]);
    } catch (err) {
      setApiError(err.message || "Müşteri eklenemedi.");
      throw err;
    } finally {
      setIsSubmitting(false);
    }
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
            title="Müşteri Yönetimi (API + SQLite)"
            subtitle="useEffect, fetch/async-await, yükleme durumu ve hata yönetimi"
          />

          <div className="cards">
            <DashboardCard label="Toplam Müşteri" value={customers.length} hint="SQLite kayıtları" />
            <DashboardCard label="Aktif Müşteri" value={activeCount} hint="Durum: Aktif" />
          </div>

          <CustomerForm onAddCustomer={handleAddCustomer} isSubmitting={isSubmitting} />

          {apiError && (
            <div className="error-banner" role="alert">
              <span>{apiError}</span>
              <button type="button" onClick={loadCustomers}>
                Tekrar Dene
              </button>
            </div>
          )}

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

          {isLoading ? (
            <div className="loading-box" aria-live="polite">
              <span className="loading-dot" />
              <span>Müşteriler API üzerinden yükleniyor...</span>
            </div>
          ) : (
            <CustomerList
              customers={customers}
              searchQuery={searchQuery}
              pendingDeleteId={pendingDeleteId}
              onRequestDelete={(id) => setPendingDeleteId(id)}
              onConfirmDelete={handleConfirmDelete}
              onCancelDelete={() => setPendingDeleteId(null)}
              onToggleStatus={handleToggleStatus}
            />
          )}
        </main>
      </div>
    </div>
  );
}
