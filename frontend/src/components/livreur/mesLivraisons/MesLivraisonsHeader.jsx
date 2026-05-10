import AppIcon from "../../common/AppIcon";

function MesLivraisonsHeader({
  t,
  language,
  chargement,
  derniereMiseAJour,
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
          <span>{t.pageDateLabel}</span>
          <h2>{t.heroTitle}</h2>
          <p>{t.heroSubtitle}</p>
        </div>

        <div className="last-update">
          <span>{t.lastUpdated}</span>
          <strong>
            {derniereMiseAJour.toLocaleString(
              language === "en" ? "en-US" : "fr-FR"
            )}
          </strong>
        </div>
      </section>
    </>
  );
}

export default MesLivraisonsHeader;