import AppIcon from "../../common/AppIcon";

export function LivreurDashboardLoading({ t }) {
  return (
    <div className="dashboard-notice">
      <AppIcon name="refresh" />
      <span>{t.loading}</span>
    </div>
  );
}

export function LivreurDashboardError({ t }) {
  return (
    <div className="dashboard-notice error">
      <AppIcon name="alert" />
      <span>{t.error}</span>
    </div>
  );
}

export function LivreurDashboardEmpty({ t }) {
  return (
    <div className="livreur-empty-card">
      <AppIcon name="inbox" size={34} />
      <strong>{t.empty}</strong>
    </div>
  );
}