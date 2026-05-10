import AppIcon from "../../common/AppIcon";

function LivreurDashboardAlerts({ alertes = [] }) {
  if (!Array.isArray(alertes) || alertes.length === 0) {
    return null;
  }

  return (
    <div className="livreur-dashboard-alerts">
      {alertes.map((alerte, index) => (
        <div
          key={`${alerte.message}-${index}`}
          className={`livreur-dashboard-alert ${alerte.type || "danger"}`}
        >
          <AppIcon name="alert" />
          <span>{alerte.message}</span>
        </div>
      ))}
    </div>
  );
}

export default LivreurDashboardAlerts;