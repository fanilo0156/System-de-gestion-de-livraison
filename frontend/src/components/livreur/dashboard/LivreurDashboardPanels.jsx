import { useNavigate } from "react-router-dom";

import AppIcon from "../../common/AppIcon";
import { getPriorityLabel } from "../../../utils/formatPriority";
import { formatStatusLabel, normalizeStatus } from "../../../utils/formatStatus";

import {
  formaterDateHeureLivreur,
  formaterDateLivreur,
} from "../../../utils/livreur/livreurLivraison.utils";

function MiniLivraisonRow({ livraison, t, language }) {
  return (
    <div className="livreur-mini-row">
      <div>
        <strong>{livraison.nomLivraison || t.unknown}</strong>
        <span>{livraison.destination || t.unknown}</span>
      </div>

      <div className="livreur-mini-meta">
        <span className={`status-badge ${normalizeStatus(livraison.statut)}`}>
          {formatStatusLabel(livraison.statut)}
        </span>

        <small>{formaterDateLivreur(livraison.datePrevueLivraison, language)}</small>
      </div>
    </div>
  );
}

function DerniereLivraison({ livraison, t, language }) {
  if (!livraison) {
    return (
      <div className="livreur-empty-card compact">
        <AppIcon name="inbox" />
        <strong>{t.noRecentDelivery}</strong>
      </div>
    );
  }

  return (
    <div className="livreur-recent-card">
      <div className="livreur-recent-head">
        <div className="admin-stat-icon blue">
          <AppIcon name="truck" />
        </div>

        <div>
          <strong>{livraison.nomLivraison || t.unknown}</strong>
          <span>{livraison.destination || t.unknown}</span>
        </div>
      </div>

      <div className="livreur-detail-grid">
        <p>
          <span>{t.status}</span>
          <strong className={`status-badge ${normalizeStatus(livraison.statut)}`}>
            {formatStatusLabel(livraison.statut)}
          </strong>
        </p>

        <p>
          <span>{t.priority}</span>
          <strong className={`priority-badge priority-${livraison.priorite}`}>
            {getPriorityLabel(livraison.priorite)} ({livraison.priorite})
          </strong>
        </p>

        <p>
          <span>{t.plannedDate}</span>
          <strong>
            {formaterDateHeureLivreur(livraison.datePrevueLivraison, language)}
          </strong>
        </p>

        <p>
          <span>{t.vehicleType}</span>
          <strong>{livraison.typeVehicule || t.unknown}</strong>
        </p>
      </div>
    </div>
  );
}


function LivreurDashboardPanels({
  livraisonsDuJour,
  derniereLivraison,
  notifications,
  t,
  language,
  onRefresh,
}) {
  const navigate = useNavigate();

  return (
    <section className="livreur-dashboard-grid">
      <div className="dashboard-card">
        <div className="section-title">{t.todayTitle}</div>

        <div className="livreur-mini-list">
          {livraisonsDuJour.length === 0 ? (
            <div className="livreur-empty-card compact">
              <AppIcon name="inbox" />
              <strong>{t.noTodayDelivery}</strong>
            </div>
          ) : (
            livraisonsDuJour
              .slice(0, 5)
              .map((livraison) => (
                <MiniLivraisonRow
                  key={livraison.id}
                  livraison={livraison}
                  t={t}
                  language={language}
                />
              ))
          )}
        </div>
      </div>

      <div className="livreur-side-panels">
        <div className="dashboard-card">
          <div className="section-title">{t.recentTitle}</div>

          <div className="livreur-panel-content">
            <DerniereLivraison
              livraison={derniereLivraison}
              t={t}
              language={language}
            />
          </div>
        </div>

        <div className="dashboard-card">
          <div className="section-title">{t.quickActionsTitle}</div>

          <div className="livreur-actions-grid">
            <button
              type="button"
              className="admin-btn primary"
              onClick={() => navigate("/livreur/mes-livraisons")}
            >
              <AppIcon name="truck" />
              {t.viewMyDeliveries}
            </button>

            <button type="button" className="admin-btn ghost" onClick={onRefresh}>
              <AppIcon name="refresh" />
              {t.refreshData}
            </button>
          </div>
        </div>


      </div>
    </section>
  );
}

export default LivreurDashboardPanels;