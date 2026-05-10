import AppIcon from "../../common/AppIcon";

import { getPriorityLabel } from "../../../utils/formatPriority";
import { formatStatusLabel, normalizeStatus } from "../../../utils/formatStatus";

import {
  formaterDateMesLivraisons,
  obtenirLibelleActionStatut,
} from "../../../utils/livreur/mesLivraisonsLivreur.utils";

function MesLivraisonsTable({
  livraisons,
  t,
  language,
  idMiseAJour,
  onVoir,
  onUpdateStatut,
}) {
  return (
    <div className="dashboard-card table-card">
      <div className="livreur-table-scroll">
        <table className="delivery-table livreur-deliveries-table">
          <thead>
            <tr>
              <th>{t.deliveryName}</th>
              <th>{t.destination}</th>
              <th>{t.plannedDate}</th>
              <th>{t.priority}</th>
              <th>{t.vehicleType}</th>
              <th>{t.weight}</th>
              <th>{t.status}</th>
              <th>{t.actions}</th>
            </tr>
          </thead>

          <tbody>
            {livraisons.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-row">
                  {t.empty}
                </td>
              </tr>
            ) : (
              livraisons.map((livraison) => {
                const actionLabel = obtenirLibelleActionStatut(
                  livraison.statut,
                  t
                );

                const isUpdating = String(idMiseAJour) === String(livraison.id);

                return (
                  <tr key={livraison.id}>
                    <td>
                      <div className="livreur-delivery-name">
                        <strong>{livraison.nomLivraison || t.unknown}</strong>
                        <span>#{livraison.id}</span>
                      </div>
                    </td>

                    <td>{livraison.destination || t.unknown}</td>

                    <td>
                      {formaterDateMesLivraisons(
                        livraison.datePrevueLivraison,
                        language
                      )}
                    </td>

                    <td>
                      <span
                        className={`priority-badge priority-${livraison.priorite}`}
                      >
                        {getPriorityLabel(livraison.priorite)} (
                        {livraison.priorite})
                      </span>
                    </td>

                    <td>{livraison.typeVehicule || t.unknown}</td>

                    <td>
                      {livraison.poids ? `${livraison.poids} kg` : "—"}
                    </td>

                    <td>
                      <span
                        className={`status-badge ${normalizeStatus(
                          livraison.statut
                        )}`}
                      >
                        {formatStatusLabel(livraison.statut)}
                      </span>
                    </td>

                    <td>
                      <div className="livreur-action-buttons">
                        <button
                          type="button"
                          className="livreur-view-button"
                          onClick={() => onVoir(livraison)}
                        >
                          <AppIcon name="eye" />
                          {t.view}
                        </button>

                        <button
                          type="button"
                          className="livreur-status-action"
                          onClick={() => onUpdateStatut(livraison)}
                          disabled={isUpdating}
                        >
                          <AppIcon
                            name={
                              normalizeStatus(livraison.statut) === "pending"
                                ? "truck"
                                : "check"
                            }
                          />
                          {isUpdating ? t.updating : actionLabel}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MesLivraisonsTable;