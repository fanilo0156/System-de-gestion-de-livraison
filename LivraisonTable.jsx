import LivraisonActions from "./LivraisonActions";
import { normalizeStatus, formatStatusLabel } from "../../utils/formatStatus";
import { getPriorityLabel } from "../../utils/formatPriority";

function LivraisonTable({
  t,
  livraisons,
  loading,
  onView,
  onAssign,
  onEdit,
  onDelete,
}) {
  return (
    <div className="livraison-card">
      <table className="livraison-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>{t.deliveryName}</th>
            <th>{t.products}</th>
            <th>{t.quantity}</th>
            <th>{t.destination}</th>
            <th>{t.status}</th>
            <th>{t.priority}</th>
            <th>{t.plannedDate}</th>
            <th>{t.actions}</th>
          </tr>
        </thead>

        <tbody>
          {livraisons.length === 0 && !loading ? (
            <tr>
              <td colSpan="9" className="empty-row">
                {t.noResults}
              </td>
            </tr>
          ) : (
            livraisons.map((item) => (
              <tr key={item.id}>
                <td className="delivery-id">#{item.id}</td>
                <td>{item.nomLivraison}</td>
                <td className="products-cell">{item.produits}</td>
                <td>{item.quantite}</td>
                <td>{item.destination}</td>

                <td>
                  <span className={`status-badge ${normalizeStatus(item.statut)}`}>
                    {formatStatusLabel(item.statut)}
                  </span>
                </td>

                <td>
                  <span className={`priority-badge priority-${item.priorite}`}>
                    {getPriorityLabel(item.priorite)} ({item.priorite})
                  </span>
                </td>

                <td>
                  {item.date ? new Date(item.date).toLocaleDateString() : "-"}
                </td>

                <td>
                  <LivraisonActions
                    livraison={item}
                    onView={onView}
                    onAssign={onAssign}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default LivraisonTable;