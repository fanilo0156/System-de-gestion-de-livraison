import AppIcon from "../../common/AppIcon";
import LivreurDashboardAlerts from "./LivreurDashboardAlerts";

function LivreurDashboardHeader({
  t,
  language,
  derniereMiseAJour,
  chargement,
  alertesDashboard = [],
  onRefresh,
  onGoToDeliveries,
}) {
  return (
    <>
      <div className="dashboard-header">
        <div>
          <h1>{t.pageTitle}</h1>

          <p>
            {new Date().toLocaleDateString(
              language === "en" ? "en-US" : "fr-FR",
              {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              }
            )}
          </p>
        </div>

        <div className="dashboard-actions">
          <button
            type="button"
            className="admin-btn ghost"
            onClick={onRefresh}
            disabled={chargement}
          >
            <AppIcon name="refresh" />
            {t.refresh}
          </button>

          <button
            type="button"
            className="admin-btn primary"
            onClick={onGoToDeliveries}
          >
            <AppIcon name="truck" />
            {t.goToDeliveries}
          </button>
        </div>
      </div>

      <LivreurDashboardAlerts alertes={alertesDashboard} />

      <section className="dashboard-hero">
        <div>
          <span>{t.dateLabel}</span>
          <h2>{t.overview}</h2>
          <p>{t.overviewSubtitle}</p>
        </div>

        <div className="last-update">
          <span>{t.lastUpdated}</span>
          <strong>{derniereMiseAJour.toLocaleString()}</strong>
        </div>
      </section>
    </>
  );
}

export default LivreurDashboardHeader;