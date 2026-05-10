import AppIcon from "../../common/AppIcon";

import { getPriorityLabel } from "../../../utils/formatPriority";

import {
  formaterDateLivreur,
  formaterDateHeureLivreur,
} from "../../../utils/livreur/livreurLivraison.utils";

function afficherProduits(value, t) {
  if (!value) return t.unknown;

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item;

        return (
          item?.nom ||
          item?.nomProduit ||
          item?.name ||
          item?.produit ||
          t.unknown
        );
      })
      .join(", ");
  }

  return String(value);
}

function HistoriqueLivreurTable({
  livraisons,
  t,
  language,
  chargement,
  onVoir,
}) {
  if (!livraisons.length && !chargement) {
    return (
      <section className="dashboard-card">
        <div className="livreur-table-scroll">
          <table className="delivery-table historique-table">
            <tbody>
              <tr>
                <td colSpan="8" className="empty-row">
                  {t.empty}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-card">
      <div className="livreur-table-scroll">
        <table className="delivery-table historique-table">
          <thead>
            <tr>
              <th>{t.id}</th>
              <th>{t.deliveryName}</th>
              <th>{t.destination}</th>
              <th>{t.products}</th>
              <th>{t.status}</th>
              <th>{t.priority}</th>
              <th>{t.date}</th>
              <th>{t.action}</th>
            </tr>
          </thead>

          <tbody>
            {livraisons.map((livraison) => (
              <tr key={livraison.id}>
                <td className="delivery-id">#{livraison.id}</td>

                <td>
                  <div className="historique-delivery-name">
                    <strong>{livraison.nomLivraison || t.unknown}</strong>
                    <span>{livraison.typeVehicule || t.unknown}</span>
                  </div>
                </td>

                <td>{livraison.destination || t.unknown}</td>

                <td className="products-cell">
                  {afficherProduits(livraison.produits, t)}
                </td>

                <td>
                  <span className="status-badge delivered">
                    {t.delivered}
                  </span>
                </td>

                <td>
                  <span className={`priority-badge priority-${livraison.priorite}`}>
                    {getPriorityLabel(livraison.priorite)} ({livraison.priorite})
                  </span>
                </td>

                <td>
                  {formaterDateLivreur(
                    livraison.dateLivraison || livraison.datePrevueLivraison,
                    language
                  )}
                </td>

                <td>
                  <button
                    type="button"
                    className="livreur-view-button"
                    onClick={() => onVoir(livraison)}
                  >
                    <AppIcon name="eye" />
                    {t.view}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default HistoriqueLivreurTable;