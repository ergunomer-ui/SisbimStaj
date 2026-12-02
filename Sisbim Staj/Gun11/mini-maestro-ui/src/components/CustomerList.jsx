import StatusBadge from "./StatusBadge";

export default function CustomerList({ customers, onToggleStatus }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Ad Soyad</th>
            <th>E-posta</th>
            <th>Durum</th>
            <th>İşlem</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => (
            <tr key={customer.id}>
              <td>{customer.adSoyad}</td>
              <td>{customer.eposta}</td>
              <td>
                <StatusBadge status={customer.durum} />
              </td>
              <td>
                <button
                  type="button"
                  onClick={() => onToggleStatus(customer.id)}
                >
                  Durum Değiştir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
