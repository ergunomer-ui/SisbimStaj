import StatusBadge from "./StatusBadge";

export default function CustomerList({
  customers,
  searchQuery,
  pendingDeleteId,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
  onToggleStatus
}) {
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr");

  const filteredCustomers = customers.filter((customer) => {
    if (!normalizedQuery) return true;
    const nameMatch = customer.adSoyad.toLocaleLowerCase("tr").includes(normalizedQuery);
    const emailMatch = customer.eposta.toLocaleLowerCase("tr").includes(normalizedQuery);
    return nameMatch || emailMatch;
  });

  if (filteredCustomers.length === 0) {
    return (
      <div className="empty-state">
        <p>Arama kriterine uygun müşteri bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Ad Soyad</th>
            <th>E-posta</th>
            <th>Durum</th>
            <th>İşlemler</th>
          </tr>
        </thead>
        <tbody>
          {filteredCustomers.map((customer) => {
            const isConfirming = pendingDeleteId === customer.id;

            return (
              <tr key={customer.id}>
                <td>{customer.adSoyad}</td>
                <td>{customer.eposta}</td>
                <td>
                  <StatusBadge status={customer.durum} />
                </td>
                <td className="actions-cell">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(customer.id)}
                  >
                    Durum Değiştir
                  </button>

                  {isConfirming ? (
                    <span className="confirm-group">
                      <span className="confirm-label">Silinsin mi?</span>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => onConfirmDelete(customer.id)}
                      >
                        Evet, Sil
                      </button>
                      <button
                        type="button"
                        onClick={onCancelDelete}
                      >
                        Vazgeç
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRequestDelete(customer.id)}
                    >
                      Sil
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
