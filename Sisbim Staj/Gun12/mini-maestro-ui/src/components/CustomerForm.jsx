import { useState } from "react";

export default function CustomerForm({ onAddCustomer }) {
  const [adSoyad, setAdSoyad] = useState("");
  const [eposta, setEposta] = useState("");
  const [durum, setDurum] = useState("Aktif");
  const [errorMessage, setErrorMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    const trimmedName = adSoyad.trim();
    const trimmedEmail = eposta.trim();

    if (!trimmedName || !trimmedEmail) {
      setErrorMessage("Ad Soyad ve E-posta alanları boş bırakılamaz.");
      return;
    }

    if (!trimmedEmail.includes("@") || !trimmedEmail.includes(".")) {
      setErrorMessage("Geçerli bir e-posta adresi girin.");
      return;
    }

    onAddCustomer({
      id: Date.now(),
      adSoyad: trimmedName,
      eposta: trimmedEmail,
      durum
    });

    setAdSoyad("");
    setEposta("");
    setDurum("Aktif");
    setErrorMessage("");
  }

  return (
    <form className="customer-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <label>
          Ad Soyad
          <input
            type="text"
            placeholder="Örn: Ayşe Demir"
            value={adSoyad}
            onChange={(e) => setAdSoyad(e.target.value)}
          />
        </label>

        <label>
          E-posta
          <input
            type="email"
            placeholder="ornek@mail.com"
            value={eposta}
            onChange={(e) => setEposta(e.target.value)}
          />
        </label>

        <label>
          Durum
          <select value={durum} onChange={(e) => setDurum(e.target.value)}>
            <option value="Aktif">Aktif</option>
            <option value="Pasif">Pasif</option>
          </select>
        </label>
      </div>

      {errorMessage && <p className="error-text">{errorMessage}</p>}

      <button type="submit" className="btn-primary">
        Müşteri Ekle
      </button>
    </form>
  );
}
