import AppIcon from "../common/AppIcon";

export function ChargementLivreurs() {
  return (
    <section className="livreur-table-card livreur-skeleton-card">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="livreur-skeleton-row" />
      ))}
    </section>
  );
}

export function EtatVideLivreur({ t }) {
  return (
    <section className="livreur-empty-state">
      <div className="livreur-empty-icon">
        <AppIcon name="inbox" size={42} />
      </div>

      <h3>{t.empty}</h3>
    </section>
  );
}

export function AlerteLivreur({ message }) {
  if (!message) return null;

  return (
    <div className="livreur-notice" role="alert">
      <AppIcon name="alert" />
      <span>{message}</span>
    </div>
  );
}

export function MessageSuccesLivreur({ message }) {
  if (!message) return null;

  return (
    <div className="livreur-notice success">
      <AppIcon name="check" />
      <span>{message}</span>
    </div>
  );
}