const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5099";

function normalizeCustomer(item) {
  return {
    id: item.id ?? item.Id,
    adSoyad: item.adSoyad ?? item.AdSoyad ?? "",
    eposta: item.eposta ?? item.Eposta ?? "",
    durum: item.durum ?? item.Durum ?? "Aktif"
  };
}

export async function getCustomers() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/customers`);

    if (!response.ok) {
      throw new Error(`Müşteri listesi alınamadı (HTTP ${response.status}).`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data.map(normalizeCustomer) : [];
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error("API sunucusuna bağlanılamıyor. Sunucunun açık olduğundan ve CORS ayarının aktif olduğundan emin olun.");
    }
    throw err;
  }
}

export async function createCustomer(payload) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/customers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      let detail = `Müşteri kaydedilemedi (HTTP ${response.status}).`;
      try {
        const errBody = await response.json();
        if (errBody?.message) detail = errBody.message;
      } catch {
        // Yanıt JSON değilse varsayılan mesaj korunur
      }
      throw new Error(detail);
    }

    const created = await response.json();
    return normalizeCustomer(created);
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error("API sunucusuna ulaşılamadığı için müşteri kaydedilemedi.");
    }
    throw err;
  }
}

export async function deleteCustomer(id) {
  const res = await fetch("http://localhost:5099/api/customers/" + id, {
method: "DELETE",
});
if (!res.ok) {
throw new Error("Müşteri silinemedi");
}
return res.status === 204 ? null : res.json();
}


