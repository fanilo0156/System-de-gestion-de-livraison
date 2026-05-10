import AppIcon from "../../common/AppIcon";

export function HistoriqueLivreurLoading({ t }) {
  return (
    <div className="dashboard-notice">
      <AppIcon name="refresh" />
      <span>{t.loading}</span>
    </div>
  );
}

export function HistoriqueLivreurError({ message }) {
  if (!message) return null;

  return (
    <div className="dashboard-notice error">
      <AppIcon name="alert" />
      <span>{message}</span>
    </div>
  );
}

export function HistoriqueLivreurEmpty({ t }) {
  return (
    <div className="livreur-empty-card">
      <AppIcon name="inbox" size={34} />
      <strong>{t.empty}</strong>
    </div>
  );
}