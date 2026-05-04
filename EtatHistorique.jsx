import AppIcon from "../common/AppIcon";

export function ChargementHistorique() {
  return (
    <section className="historique-table-card historique-skeleton-card">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="historique-skeleton-row" />
      ))}
    </section>
  );
}

export function HistoriqueVide({ t }) {
  return (
    <section className="historique-empty-state">
      <div className="historique-empty-icon">
        <AppIcon name="inbox" size={42} />
      </div>

      <h3>{t.empty}</h3>
    </section>
  );
}

export function AlerteHistorique({ message }) {
  if (!message) return null;

  return (
    <div className="historique-notice" role="alert">
      <AppIcon name="alert" />
      <span>{message}</span>
    </div>
  );
}