import AppIcon from "../common/AppIcon";

function EnteteGestionLivreur({ t, chargement, onActualiser }) {
  return (
    <section className="livreur-hero">
      <div>
        <span className="livreur-eyebrow">{t.driversManagement}</span>
        <h1>{t.pageTitle}</h1>
        <p>{t.pageSubtitle}</p>
      </div>

      <button
        type="button"
        className="livreur-refresh-button"
        onClick={onActualiser}
        disabled={chargement}
      >
        <AppIcon name="refresh" />
        {t.refresh}
      </button>
    </section>
  );
}

export default EnteteGestionLivreur;