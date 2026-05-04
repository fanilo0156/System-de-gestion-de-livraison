import AppIcon from "../common/AppIcon";
import { HistoriqueVide } from "./EtatHistorique";

import {
  formaterDate,
  formaterDateHeure,
  obtenirLibelleVehicule,
  obtenirNomLivreur,
} from "../../utils/historiqueLivraison.utils";

function TableauHistorique({ historique, language, t, onVoirDetails }) {
  if (!historique.length) {
    return <HistoriqueVide t={t} />;
  }

  return (
    <section className="historique-table-card">
      <div className="historique-table-scroll">
        <table className="historique-table">
          <thead>
            <tr>
              <th>{t.deliveryName}</th>
              <th>{t.destination}</th>
              <th>{t.plannedDate}</th>
              <th>{t.deliveryDate}</th>
              <th>{t.status}</th>
              <th>{t.vehicleType}</th>
              <th>{t.weight}</th>
              <th>{t.priority}</th>
              <th>{t.livreur}</th>
              <th>{t.viewDetails}</th>
            </tr>
          </thead>

          <tbody>
            {historique.map((item) => (
              <tr key={item.id}>
                <td>
                  <strong className="historique-delivery-name">
                    {item.nomLivraison || t.unknown}
                  </strong>

                  <span className="historique-description">
                    {item.description || t.noDescription}
                  </span>
                </td>

                <td>{item.destination || t.unknown}</td>

                <td>{formaterDate(item.datePrevueLivraison, language)}</td>

                <td>{formaterDateHeure(item.dateHeureLivraison, language)}</td>

                <td>
                  <span className="historique-badge">{t.delivered}</span>
                </td>

                <td>
                  <span className="historique-chip">
                    <AppIcon name="car" />
                    {obtenirLibelleVehicule(item.typeVehicule, t)}
                  </span>
                </td>

                <td>
                  {item.poids !== null && item.poids !== undefined
                    ? `${item.poids} ${t.kg}`
                    : "—"}
                </td>

                <td>{item.priorite ?? "—"}</td>

                <td>{obtenirNomLivreur(item, t)}</td>

                <td>
                  <button
                    type="button"
                    className="historique-details-link"
                    onClick={() => onVoirDetails(item)}
                  >
                    <AppIcon name="eye" />
                    {t.viewDetails}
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

export default TableauHistorique;