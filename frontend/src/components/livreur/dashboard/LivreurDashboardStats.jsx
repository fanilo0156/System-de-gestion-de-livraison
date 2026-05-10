import AppIcon from "../../common/AppIcon";

function StatItem({ icon, label, value, color }) {
  return (
    <article className="admin-stat-card">
      <div className={`admin-stat-icon ${color}`}>
        <AppIcon name={icon} />
      </div>

      <strong>{value}</strong>
      <span>{label}</span>
    </article>
  );
}

function LivreurDashboardStats({ statistiques, t }) {
  return (
    <section className="livreur-stats-grid">
      <StatItem
        icon="package"
        label={t.totalDeliveries}
        value={statistiques.total}
        color="blue"
      />

      <StatItem
        icon="history"
        label={t.pendingDeliveries}
        value={statistiques.pending}
        color="orange"
      />

      <StatItem
        icon="truck"
        label={t.inProgressDeliveries}
        value={statistiques.transit}
        color="blue"
      />

      <StatItem
        icon="check"
        label={t.deliveredDeliveries}
        value={statistiques.delivered}
        color="green"
      />

      <StatItem
        icon="alert"
        label={t.urgentDeliveries}
        value={statistiques.urgent}
        color="red"
      />
    </section>
  );
}

export default LivreurDashboardStats;