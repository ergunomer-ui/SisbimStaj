const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5099";

function normalizeTask(item) {
  return {
    id: item.id ?? item.Id,
    projectId: item.projectId ?? item.ProjectId,
    baslik: item.baslik ?? item.Baslik ?? "",
    durum: item.durum ?? item.Durum ?? "Bekliyor"
  };
}

export async function getTasks(projectId = null) {
  try {
    const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : "";
    const response = await fetch(`${API_BASE_URL}/api/tasks${query}`);

    if (!response.ok) {
      throw new Error(`Görevler alınamadı (HTTP ${response.status}).`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data.map(normalizeTask) : [];
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error("API sunucusuna bağlanılamıyor. Sunucunun açık olduğundan emin olun.");
    }
    throw err;
  }
}

export async function createTask(payload) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: Number(payload.projectId),
        baslik: payload.baslik,
        durum: payload.durum
      })
    });

    if (!response.ok) {
      let detail = `Görev eklenemedi (HTTP ${response.status}).`;
      try {
        const errBody = await response.json();
        if (errBody?.message) detail = errBody.message;
      } catch {
        // JSON parse hatası yok sayılır
      }
      throw new Error(detail);
    }

    const created = await response.json();
    return normalizeTask(created);
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error("API sunucusuna ulaşılamadığı için görev kaydedilemedi.");
    }
    throw err;
  }
}

export async function updateTaskStatus(id, durum) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/tasks/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ durum })
    });

    if (!response.ok) {
      let detail = `Görev durumu güncellenemedi (HTTP ${response.status}).`;
      try {
        const errBody = await response.json();
        if (errBody?.message) detail = errBody.message;
      } catch {
        // JSON parse hatası yok sayılır
      }
      throw new Error(detail);
    }

    return await response.json();
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error("API sunucusuna ulaşılamadığı için görev durumu güncellenemedi.");
    }
    throw err;
  }
}

export async function updateTaskPriority(id, oncelik) {
  const res = await fetch("http://localhost:5099/api/tasks/" + id + "/priority", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ oncelik }),
  });
  if (!res.ok) {
    throw new Error("Görev önceliği güncellenemedi");
  }
  return res.json();
}

