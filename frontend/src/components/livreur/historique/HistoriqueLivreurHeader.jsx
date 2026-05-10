import AppIcon from "../../common/AppIcon";

function HistoriqueLivreurHeader({
  t,
  language,
  derniereMiseAJour,
  chargement,
  onRefresh,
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
        </div>
      </div>

      <section className="dashboard-hero">
        <div>
          <span>{t.pageTitle}</span>
          <h2>{t.pageSubtitle}</h2>
        </div>

        <div className="last-update">
          <span>{t.lastUpdated}</span>
          <strong>{derniereMiseAJour.toLocaleString()}</strong>
        </div>
      </section>
    </>
  );
}

export default HistoriqueLivreurHeader;