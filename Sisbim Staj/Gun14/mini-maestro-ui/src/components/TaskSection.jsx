import { useState } from "react";

const STATUS_OPTIONS = ["Bekliyor", "Devam Ediyor", "Tamamlandı"];

export default function TaskSection({
  projects,
  selectedProjectId,
  onSelectProject,
  tasks,
  onAddTask,
  onChangeTaskStatus,
  isSubmitting
}) {
  const [baslik, setBaslik] = useState("");
  const [durum, setDurum] = useState("Bekliyor");
  const [formError, setFormError] = useState("");

  const activeProjectId =
    selectedProjectId ?? (projects.length > 0 ? projects[0].id : null);

  const selectedProject = projects.find(
    (p) => Number(p.id) === Number(activeProjectId)
  );

  const filteredTasks = activeProjectId
    ? tasks.filter((t) => Number(t.projectId) === Number(activeProjectId))
    : tasks;

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedTitle = baslik.trim();

    if (!activeProjectId) {
      setFormError("Görev eklemek için önce bir proje oluşturmalı ve seçmelisin.");
      return;
    }

    if (!trimmedTitle) {
      setFormError("Görev başlığı boş bırakılamaz.");
      return;
    }

    try {
      setFormError("");
      await onAddTask({
        projectId: Number(activeProjectId),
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
              : "Görevleri filtrelemek veya eklemek için bir proje seç."}
          </p>
        </div>

        <label className="filter-inline">
          Proje Filtresi (Dropdown)
          <select
            value={activeProjectId ?? ""}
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
      </div>

      <form className="inline-form" onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          placeholder={
            selectedProject
              ? `${selectedProject.baslik} için yeni görev...`
              : "Önce proje seçin veya görev başlığı girin..."
          }
          value={baslik}
          onChange={(e) => setBaslik(e.target.value)}
          disabled={isSubmitting || !activeProjectId}
        />

        <select
          value={durum}
          onChange={(e) => setDurum(e.target.value)}
          disabled={isSubmitting || !activeProjectId}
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
          disabled={isSubmitting || !activeProjectId}
        >
          {isSubmitting ? "Kaydediliyor..." : "Görev Ekle"}
        </button>
      </form>

      {formError && <p className="error-text">{formError}</p>}

      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          Seçili projeye ait görev bulunamadı.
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
