import { useState } from "react";

const STATUS_OPTIONS = ["Bekliyor", "Devam Ediyor", "Tamamlandı"];

export default function TaskSection({
  projects,
  selectedProjectId,
  onSelectProject,
  statusFilter,
  onChangeStatusFilter,
  tasks,
  onAddTask,
  onChangeTaskStatus,
  isSubmitting
}) {
  const [baslik, setBaslik] = useState("");
  const [durum, setDurum] = useState("Bekliyor");
  const [formError, setFormError] = useState("");

  const selectedProject = projects.find(
    (p) => Number(p.id) === Number(selectedProjectId)
  );

  const filteredTasks = tasks.filter((t) => {
    const matchesProject = selectedProjectId
      ? Number(t.projectId) === Number(selectedProjectId)
      : true;
    const matchesStatus =
      statusFilter === "Tümü" ? true : t.durum === statusFilter;
    return matchesProject && matchesStatus;
  });

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedTitle = baslik.trim();

    if (!selectedProjectId) {
      setFormError("Görev eklemek için önce bir proje seçmelisin.");
      return;
    }

    if (!trimmedTitle) {
      setFormError("Görev başlığı boş bırakılamaz.");
      return;
    }

    try {
      setFormError("");
      await onAddTask({
        projectId: Number(selectedProjectId),
        baslik: trimmedTitle,
        durum
      });
      setBaslik("");
      setDurum("Bekliyor");
    } catch (err) {
      setFormError(err.message || "Görev eklenirken hata oluştu.");
    }
  }

  return (
    <section className="module-box" aria-label="Görev Yönetimi">
      <div className="module-header">
        <div>
          <h3>Görevler (Proje → Görev)</h3>
          <p className="module-desc">
            {selectedProject
              ? `Seçili proje: ${selectedProject.baslik} (FK: ProjectId = ${selectedProject.id})`
              : "Tüm projelerin görevleri listeleniyor; filtrelemek için proje seç."}
          </p>
        </div>

        <div className="filter-group">
          <label className="filter-inline">
            Proje Filtresi
            <select
              value={selectedProjectId ?? ""}
              onChange={(e) =>
                onSelectProject(e.target.value ? Number(e.target.value) : null)
              }
            >
              <option value="">Tüm Projeler</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.baslik} (#{p.id})
                </option>
              ))}
            </select>
          </label>

          <label className="filter-inline">
            Durum Filtresi
            <select
              value={statusFilter}
              onChange={(e) => onChangeStatusFilter(e.target.value)}
            >
              <option value="Tümü">Tümü</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <form className="inline-form" onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          placeholder={
            selectedProject
              ? `${selectedProject.baslik} için yeni görev...`
              : "Görev eklemek için önce bir proje seçin..."
          }
          value={baslik}
          onChange={(e) => setBaslik(e.target.value)}
          disabled={isSubmitting || !selectedProjectId}
        />

        <select
          value={durum}
          onChange={(e) => setDurum(e.target.value)}
          disabled={isSubmitting || !selectedProjectId}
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
          disabled={isSubmitting || !selectedProjectId}
        >
          {isSubmitting ? "Kaydediliyor..." : "Görev Ekle"}
        </button>
      </form>

      {formError && <p className="error-text">{formError}</p>}

      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <strong>Gösterilecek görev bulunamadı.</strong>
          <span>
            Seçili proje veya "{statusFilter}" durum filtresine uygun kayıt yok; filtreyi değiştir veya yeni görev ekle.
          </span>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Görev</th>
              <th>Proje (FK)</th>
              <th>Durum</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map((task) => {
              const proj = projects.find(
                (p) => Number(p.id) === Number(task.projectId)
              );

              return (
                <tr key={task.id}>
                  <td>
                    <strong>{task.baslik}</strong>
                  </td>
                  <td>
                    {proj ? `${proj.baslik} (#${task.projectId})` : `#${task.projectId}`}
                  </td>
                  <td>
                    <select
                      aria-label={`${task.baslik} görev durumu`}
                      value={task.durum}
                      onChange={(e) => onChangeTaskStatus(task.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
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
