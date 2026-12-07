import { useState } from "react";

const STATUS_OPTIONS = ["Bekliyor", "Devam Ediyor", "Tamamlandı"];

export default function ProjectSection({
  customers,
  selectedCustomerId,
  onSelectCustomer,
  projects,
  selectedProjectId,
  onSelectProject,
  onAddProject,
  onChangeProjectStatus,
  isSubmitting
}) {
  const [baslik, setBaslik] = useState("");
  const [durum, setDurum] = useState("Bekliyor");
  const [formError, setFormError] = useState("");

  const filteredProjects = selectedCustomerId
    ? projects.filter((p) => Number(p.customerId) === Number(selectedCustomerId))
    : projects;

  const selectedCustomer = customers.find(
    (c) => Number(c.id) === Number(selectedCustomerId)
  );

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedTitle = baslik.trim();

    if (!selectedCustomerId) {
      setFormError("Proje eklemek için önce bir müşteri seçmelisin.");
      return;
    }

    if (!trimmedTitle) {
      setFormError("Proje başlığı boş bırakılamaz.");
      return;
    }

    try {
      setFormError("");
      await onAddProject({
        customerId: Number(selectedCustomerId),
        baslik: trimmedTitle,
        durum
      });
      setBaslik("");
      setDurum("Bekliyor");
    } catch (err) {
      setFormError(err.message || "Proje eklenirken hata oluştu.");
    }
  }

  return (
    <section className="module-box" aria-label="Proje Yönetimi">
      <div className="module-header">
        <div>
          <h3>Projeler (Müşteri → Proje)</h3>
          <p className="module-desc">
            {selectedCustomer
              ? `Seçili müşteri: ${selectedCustomer.adSoyad} (FK: CustomerId = ${selectedCustomer.id})`
              : "Tüm müşterilerin projeleri gösteriliyor; filtrelemek için müşteri seç."}
          </p>
        </div>

        <label className="filter-inline">
          Müşteri Filtresi (Dropdown)
          <select
            value={selectedCustomerId ?? ""}
            onChange={(e) =>
              onSelectCustomer(e.target.value ? Number(e.target.value) : null)
            }
          >
            <option value="">Tüm Müşteriler</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.adSoyad} (#{c.id})
              </option>
            ))}
          </select>
        </label>
      </div>

      <form className="inline-form" onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          placeholder={
            selectedCustomer
              ? `${selectedCustomer.adSoyad} için yeni proje başlığı...`
              : "Önce müşteri seçin veya başlık girin..."
          }
          value={baslik}
          onChange={(e) => setBaslik(e.target.value)}
          disabled={isSubmitting || customers.length === 0}
        />

        <select
          value={durum}
          onChange={(e) => setDurum(e.target.value)}
          disabled={isSubmitting}
        >
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="btn-primary"
          disabled={isSubmitting || customers.length === 0}
        >
          {isSubmitting ? "Kaydediliyor..." : "Proje Ekle"}
        </button>
      </form>

      {formError && <p className="error-text">{formError}</p>}

      {filteredProjects.length === 0 ? (
        <div className="empty-state">
          Seçili filtreye uygun proje bulunamadı.
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Proje</th>
              <th>Müşteri (FK)</th>
              <th>Durum</th>
              <th>Görevler</th>
            </tr>
          </thead>
          <tbody>
            {filteredProjects.map((project) => {
              const owner = customers.find(
                (c) => Number(c.id) === Number(project.customerId)
              );
              const isSelected = Number(selectedProjectId) === Number(project.id);

              return (
                <tr key={project.id} className={isSelected ? "row-selected" : ""}>
                  <td>
                    <strong>{project.baslik}</strong>
                  </td>
                  <td>
                    {owner ? `${owner.adSoyad} (#${project.customerId})` : `#${project.customerId}`}
                  </td>
                  <td>
                    <select
                      aria-label={`${project.baslik} proje durumu`}
                      value={project.durum}
                      onChange={(e) => onChangeProjectStatus(project.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => onSelectProject(project.id)}
                    >
                      {isSelected ? "Seçili Proje" : "Görevleri Gör"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
