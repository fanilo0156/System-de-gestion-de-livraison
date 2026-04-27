import AppIcon from "../common/AppIcon";

function StatCard({ icon, label, value, color, hint }) {
  return (
    <div className={`admin-stat-card ${color}`}>
      <div className="admin-stat-top">
        <div className={`admin-stat-icon ${color}`}>
          <AppIcon name={icon} />
        </div>
      </div>

      <strong>{value}</strong>
      <span>{label}</span>
      <small>{hint}</small>
    </div>
  );
}

export default StatCard;