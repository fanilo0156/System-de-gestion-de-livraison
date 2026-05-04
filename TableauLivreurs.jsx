import AppIcon from "../common/AppIcon";
import BadgeStatutLivreur from "./BadgeStatutLivreur";
import { EtatVideLivreur } from "./EtatsGestionLivreur";

function TableauLivreurs({ livreurs, t, onVoir, onAssigner }) {
  if (!livreurs.length) {
    return <EtatVideLivreur t={t} />;
  }

  return (
    <section className="livreur-table-card">
      <div className="livreur-table-scroll">
        <table className="livreur-table">
          <thead>
            <tr>
              <th>{t.id}</th>
              <th>{t.name}</th>
              <th>{t.firstName}</th>
              <th>{t.email}</th>
              <th>{t.status}</th>
              <th>{t.action}</th>
            </tr>
          </thead>

          <tbody>
            {livreurs.map((livreur) => (
              <tr key={livreur.id || livreur.email}>
                <td className="livreur-id">
                  {livreur.id ? `#${livreur.id}` : "—"}
                </td>

                <td>
                  <div className="livreur-driver-cell">
                    <div className="livreur-avatar">
                      <AppIcon name="user" />
                    </div>

                    <strong>{livreur.nom || t.unknown}</strong>
                  </div>
                </td>

                <td>{livreur.prenom || t.unknown}</td>
                <td>{livreur.email || t.noEmail}</td>

                <td>
                  <BadgeStatutLivreur disponible={livreur.disponible} t={t} />
                </td>

                <td>
                  <div className="livreur-action-buttons">
                    <button
                      type="button"
                      className="livreur-view-button"
                      onClick={() => onVoir(livreur)}
                    >
                      <AppIcon name="eye" />
                      {t.view}
                    </button>

                    <button
                      type="button"
                      className={`livreur-assign-button ${
                        livreur.disponible === true ? "" : "disabled"
                      }`}
                      onClick={() => onAssigner(livreur)}
                      title={
                        livreur.disponible === true
                          ? t.assign
                          : t.driverUnavailableError
                      }
                    >
                      <AppIcon name="assign" />
                      {t.assign}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default TableauLivreurs;