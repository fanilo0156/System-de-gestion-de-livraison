import AppIcon from "../common/AppIcon";

function CarteStatistique({ icon, label, value }) {
  return (
    <article className="historique-stat-card">
      <div className="historique-stat-icon">
        <AppIcon name={icon} />
      </div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function CartesStatistiquesHistorique({
  total,
  derniereDateLivraison,
  dernierVehicule,
  t,
}) {
  return (
    <section
      className="historique-stats-grid"
      aria-label="Résumé historique"
    >
      <CarteStatistique
        icon="check"
        label={t.totalCompleted}
        value={total}
      />

      <CarteStatistique
        icon="history"
        label={t.latestDelivery}
        value={derniereDateLivraison}
      />

      <CarteStatistique
        icon="car"
        label={t.vehicle}
        value={dernierVehicule}
      />
    </section>
  );
}

export default CartesStatistiquesHistorique;