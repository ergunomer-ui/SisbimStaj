import { useEffect, useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import DashboardCard from "./components/DashboardCard";
import CustomerForm from "./components/CustomerForm";
import CustomerList from "./components/CustomerList";
import ProjectSection from "./components/ProjectSection";
import TaskSection from "./components/TaskSection";
import PageTitle from "./components/PageTitle";
import { getCustomers, createCustomer } from "./services/customerApi";
import { getProjects, createProject, updateProjectStatus } from "./services/projectsApi";
import { getTasks, createTask, updateTaskStatus } from "./services/tasksApi";

export default function App() {
  const [selectedMenu, setSelectedMenu] = useState("Müşteriler");
  const [customers, setCustomers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  async function loadAllData() {
    setIsLoading(true);
    setApiError("");
    try {
      const [customersData, projectsData, tasksData] = await Promise.all([
        getCustomers(),
        getProjects(),
        getTasks()
      ]);

      setCustomers(customersData);
      setProjects(projectsData);
      setTasks(tasksData);

      setSelectedCustomerId((prev) => {
        if (prev && customersData.some((c) => Number(c.id) === Number(prev))) {
          return prev;
        }
        return customersData.length > 0 ? customersData[0].id : null;
      });

      setSelectedProjectId((prev) => {
        if (prev && projectsData.some((p) => Number(p.id) === Number(prev))) {
          return prev;
        }
        return projectsData.length > 0 ? projectsData[0].id : null;
      });
    } catch (err) {
      setApiError(err.message || "Veriler API üzerinden yüklenemedi.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAllData();
  }, []);

  function handleSelectCustomer(customerId) {
    setSelectedCustomerId(customerId);

    if (customerId) {
      const customerProjects = projects.filter(
        (p) => Number(p.customerId) === Number(customerId)
      );
      if (customerProjects.length > 0) {
        const stillValid = customerProjects.some(
          (p) => Number(p.id) === Number(selectedProjectId)
        );
        if (!stillValid) {
          setSelectedProjectId(customerProjects[0].id);
        }
      } else {
        setSelectedProjectId(null);
      }
    }
  }

  async function handleAddCustomer(newCustomerPayload) {
    setIsSubmitting(true);
    setApiError("");
    try {
      const created = await createCustomer(newCustomerPayload);
      setCustomers((prev) => [created, ...prev]);
      setSelectedCustomerId(created.id);
    } catch (err) {
      setApiError(err.message || "Müşteri eklenemedi.");
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleAddProject(newProjectPayload) {
    setIsSubmitting(true);
    setApiError("");
    try {
      const created = await createProject(newProjectPayload);
      setProjects((prev) => [created, ...prev]);
      setSelectedCustomerId(created.customerId);
      setSelectedProjectId(created.id);
    } catch (err) {
      setApiError(err.message || "Proje eklenemedi.");
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleChangeProjectStatus(projectId, nextStatus) {
    setApiError("");
    try {
      await updateProjectStatus(projectId, nextStatus);
      setProjects((prev) =>
        prev.map((p) => (Number(p.id) === Number(projectId) ? { ...p, durum: nextStatus } : p))
      );
    } catch (err) {
      setApiError(err.message || "Proje durumu güncellenemedi.");
    }
  }

  async function handleAddTask(newTaskPayload) {
    setIsSubmitting(true);
    setApiError("");
    try {
      const created = await createTask(newTaskPayload);
      setTasks((prev) => [created, ...prev]);
      setSelectedProjectId(created.projectId);
    } catch (err) {
      setApiError(err.message || "Görev eklenemedi.");
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleChangeTaskStatus(taskId, nextStatus) {
    setApiError("");
    try {
      await updateTaskStatus(taskId, nextStatus);
      setTasks((prev) =>
        prev.map((t) => (Number(t.id) === Number(taskId) ? { ...t, durum: nextStatus } : t))
      );
    } catch (err) {
      setApiError(err.message || "Görev durumu güncellenemedi.");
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

  const activeCustomersCount = customers.filter((c) => c.durum === "Aktif").length;

  return (
    <div className="layout">
      <Header brandName="Mini Maestro" activeSection={selectedMenu} />
      <div className="content">
        <Sidebar
          menuItems={["Özet", "Müşteriler", "Projeler", "Görevler"]}
          selectedMenu={selectedMenu}
          onSelectMenu={setSelectedMenu}
        />
        <main className="main">
          <PageTitle
            title="Müşteri → Proje → Görev Akışı"
            subtitle="İlişkili veri, dropdown filtreleme, durum yönetimi ve SQLite kalıcılığı"
          />

          <div className="cards">
            <DashboardCard label="Toplam Müşteri" value={customers.length} hint={`Aktif: ${activeCustomersCount}`} />
            <DashboardCard label="Toplam Proje" value={projects.length} hint="Müşteriye bağlı kayıtlar" />
            <DashboardCard label="Toplam Görev" value={tasks.length} hint="Projeye bağlı görevler" />
          </div>

          {apiError && (
            <div className="error-banner" role="alert">
              <span>{apiError}</span>
              <button type="button" onClick={loadAllData}>
                Tekrar Dene
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="loading-box" aria-live="polite">
              <span className="loading-dot" />
              <span>Müşteriler, projeler ve görevler yükleniyor...</span>
            </div>
          ) : (
            <>
              <CustomerForm onAddCustomer={handleAddCustomer} isSubmitting={isSubmitting} />

              <div className="toolbar">
                <input
                  type="search"
                  className="search-input"
                  placeholder="Müşteri ad soyad veya e-posta ile ara..."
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

              <ProjectSection
                customers={customers}
                selectedCustomerId={selectedCustomerId}
                onSelectCustomer={handleSelectCustomer}
                projects={projects}
                selectedProjectId={selectedProjectId}
                onSelectProject={setSelectedProjectId}
                onAddProject={handleAddProject}
                onChangeProjectStatus={handleChangeProjectStatus}
                isSubmitting={isSubmitting}
              />

              <TaskSection
                projects={projects}
                selectedProjectId={selectedProjectId}
                onSelectProject={setSelectedProjectId}
                tasks={tasks}
                onAddTask={handleAddTask}
                onChangeTaskStatus={handleChangeTaskStatus}
                isSubmitting={isSubmitting}
              />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
