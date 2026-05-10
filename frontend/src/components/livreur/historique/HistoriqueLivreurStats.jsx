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

function HistoriqueLivreurStats({ statistiques, t }) {
  return (
    <section className="historique-stats-grid">
      <StatItem
        icon="check"
        label={t.totalDelivered}
        value={statistiques.total}
        color="green"
      />

      <StatItem
        icon="calendar"
        label={t.deliveredToday}
        value={statistiques.today}
        color="blue"
      />

      <StatItem
        icon="history"
        label={t.deliveredThisWeek}
        value={statistiques.week}
        color="orange"
      />

      <StatItem
        icon="package"
        label={t.deliveredThisMonth}
        value={statistiques.month}
        color="blue"
      />
    </section>
  );
}

export default HistoriqueLivreurStats;