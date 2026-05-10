import AppIcon from "../common/AppIcon";

import { useLanguage } from "../../hooks/useLanguage";
import { normalizeStatus } from "../../utils/formatStatus";
import livraisonPrioritaireTranslations from "../../i18n/livraisonPrioritaire.translations";
function formatDate(value, language = "fr") {
  if (!value) return "—";

  const date = new Date(String(value).replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(language === "en" ? "en-US" : "fr-FR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function hasValue(value) {
  return value !== null && value !== undefined && value !== "";
}

function getStatusLabel(statut, t) {
  const status = normalizeStatus(statut);

  return t.statusLabels?.[status] || t.statusLabels?.unknown || "—";
}

function getPriorityLabelTranslated(priority, t) {
  const value = Number(priority);

  return t.priorityLevels?.[value] || t.notProvided || "—";
}

function LigneInfo({ label, value, children }) {
  return (
    <p className="priority-delivery-line">
      <span>{label}</span>
      {children || <strong>{hasValue(value) ? value : "—"}</strong>}
    </p>
  );
}

function LivraisonPrioritaireCard({
  livraison,
  loading,
  error,
  onRefresh,
  onVoir,
  title,
  subtitle,
}) {
  const languageContext = useLanguage();
  const language = languageContext?.language || languageContext?.lang || "fr";

  const t =
    livraisonPrioritaireTranslations[language] ||
    livraisonPrioritaireTranslations.fr;

const finalTitle = title || t.title;

  return (
    <section className="dashboard-card priority-delivery-card">
      <div className="priority-delivery-header">
          <div>
            <div className="section-title no-border">{finalTitle}</div>
          </div>

        <button
          type="button"
          className="admin-btn ghost priority-refresh-button"
          onClick={onRefresh}
          disabled={loading}
        >
          <AppIcon name="refresh" />
          {t.refresh}
        </button>
      </div>

      {loading && (
        <div className="priority-delivery-state">
          {t.loading}
        </div>
      )}

      {error && !loading && (
        <div className="priority-delivery-state error">{error}</div>
      )}

      {!loading && !error && !livraison && (
        <div className="priority-delivery-empty">
          <AppIcon name="inbox" />
          <strong>{t.empty}</strong>
        </div>
      )}

      {!loading && !error && livraison && (
        <div className="priority-delivery-content">
          <div className="priority-delivery-main">
            <div className="admin-stat-icon red">
              <AppIcon name="alert" />
            </div>

            <div>
              <strong>{livraison.nomLivraison || t.unnamedDelivery}</strong>
              <span>{livraison.destination || t.unknownDestination}</span>
            </div>
          </div>

          <div className="priority-delivery-grid">
            <LigneInfo
              label={t.id}
              value={hasValue(livraison.id) ? `#${livraison.id}` : "—"}
            />

            <LigneInfo label={t.status}>
              <strong
                className={`status-badge ${normalizeStatus(
                  livraison.statut
                )}`}
              >
                {getStatusLabel(livraison.statut, t)}
              </strong>
            </LigneInfo>

            <LigneInfo label={t.priority}>
              <strong
                className={`priority-badge priority-${livraison.priorite}`}
              >
                {getPriorityLabelTranslated(livraison.priorite, t)} (
                {hasValue(livraison.priorite) ? livraison.priorite : "—"})
              </strong>
            </LigneInfo>

            <LigneInfo
              label={t.priorityScore}
              value={hasValue(livraison.score) ? String(livraison.score) : t.notCalculated}
            />

            <LigneInfo
              label={t.totalWeight}
              value={hasValue(livraison.poids) ? `${livraison.poids} kg` : "—"}
            />

            <LigneInfo
              label={t.automaticVehicle}
              value={livraison.typeVehicule || t.notProvided}
            />

            <LigneInfo
              label={t.plannedDate}
              value={formatDate(livraison.datePrevueLivraison, language)}
            />
          </div>

          {typeof onVoir === "function" && (
            <button
              type="button"
              className="admin-btn primary priority-view-button"
              onClick={() => onVoir(livraison)}
            >
              <AppIcon name="eye" />
              {t.viewDetails}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export default LivraisonPrioritaireCard;