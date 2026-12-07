const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5099";

function normalizeProject(item) {
  return {
    id: item.id ?? item.Id,
    customerId: item.customerId ?? item.CustomerId,
    baslik: item.baslik ?? item.Baslik ?? "",
    durum: item.durum ?? item.Durum ?? "Bekliyor"
  };
}

export async function getProjects(customerId = null) {
  try {
    const query = customerId ? `?customerId=${encodeURIComponent(customerId)}` : "";
    const response = await fetch(`${API_BASE_URL}/api/projects${query}`);

    if (!response.ok) {
      throw new Error(`Projeler alınamadı (HTTP ${response.status}).`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data.map(normalizeProject) : [];
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error("API sunucusuna bağlanılamıyor. Sunucunun açık olduğundan emin olun.");
    }
    throw err;
  }
}

export async function createProject(payload) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: Number(payload.customerId),
        baslik: payload.baslik,
        durum: payload.durum
      })
    });

    if (!response.ok) {
      let detail = `Proje eklenemedi (HTTP ${response.status}).`;
      try {
        const errBody = await response.json();
        if (errBody?.message) detail = errBody.message;
      } catch {
        // JSON parse hatası yok sayılır
      }
      throw new Error(detail);
    }

    const created = await response.json();
    return normalizeProject(created);
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error("API sunucusuna ulaşılamadığı için proje kaydedilemedi.");
    }
    throw err;
  }
}

export async function updateProjectStatus(id, durum) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/projects/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ durum })
    });

    if (!response.ok) {
      let detail = `Proje durumu güncellenemedi (HTTP ${response.status}).`;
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
      throw new Error("API sunucusuna ulaşılamadığı için proje durumu güncellenemedi.");
    }
    throw err;
  }
}

