import AppIcon from "../common/AppIcon";

function CarteStatistiqueLivreur({ icon, label, value, tone }) {
  return (
    <article className={`livreur-stat-card ${tone}`}>
      <div className="livreur-stat-icon">
        <AppIcon name={icon} />
      </div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function CartesStatistiquesLivreur({ statistiques, t }) {
  return (
    <section className="livreur-stats-grid">
      <CarteStatistiqueLivreur
        icon="drivers"
        label={t.totalDrivers}
        value={statistiques.total}
        tone="primary"
      />

      <CarteStatistiqueLivreur
        icon="check"
        label={t.availableDrivers}
        value={statistiques.available}
        tone="success"
      />

      <CarteStatistiqueLivreur
        icon="x"
        label={t.unavailableDrivers}
        value={statistiques.unavailable}
        tone="danger"
      />

      <CarteStatistiqueLivreur
        icon="help"
        label={t.unknownDrivers}
        value={statistiques.unknown}
        tone="neutral"
      />
    </section>
  );
}

export default CartesStatistiquesLivreur;