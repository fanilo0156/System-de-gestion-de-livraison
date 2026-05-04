import AppIcon from "../common/AppIcon";

import {
  formaterDateSimple,
  obtenirNomCompletLivreur,
} from "../../utils/gestionLivreur.utils";

function ModaleAssignationLivreur({
  livreur,
  livraisons,
  idLivraisonSelectionnee,
  setIdLivraisonSelectionnee,
  chargement,
  assignationEnCours,
  t,
  onAssigner,
  onClose,
}) {
  if (!livreur) return null;

  return (
    <div className="livreur-modal-overlay" onClick={onClose}>
      <section
        className="livreur-detail-modal livreur-assign-modal"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="livreur-modal-header">
          <h2>{t.assignTitle}</h2>

          <button
            type="button"
            className="livreur-modal-close"
            onClick={onClose}
            aria-label={t.close}
          >
            <AppIcon name="close" />
          </button>
        </div>

        <p className="livreur-assign-help">
          {t.assignHelp}{" "}
          <strong>{obtenirNomCompletLivreur(livreur, t)}</strong>
        </p>

        {chargement ? (
          <div className="livreur-assign-loading">
            {t.loadingDeliveries}
          </div>
        ) : livraisons.length === 0 ? (
          <div className="livreur-assign-empty">
            <AppIcon name="inbox" />
            <span>{t.noUnassignedDelivery}</span>
          </div>
        ) : (
          <div className="livreur-assign-list">
            {livraisons.map((livraison) => (
              <label
                key={livraison.id}
                className={`livreur-assign-item ${
                  String(idLivraisonSelectionnee) === String(livraison.id)
                    ? "selected"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="livraisonAssign"
                  value={livraison.id}
                  checked={
                    String(idLivraisonSelectionnee) === String(livraison.id)
                  }
                  onChange={(event) =>
                    setIdLivraisonSelectionnee(event.target.value)
                  }
                />

                <div>
                  <strong>{livraison.nomLivraison || t.unknown}</strong>

                  <span>
                    {livraison.destination || t.unknown} •{" "}
                    {formaterDateSimple(livraison.datePrevueLivraison)}
                  </span>

                  <small>
                    {t.priority}: {livraison.priorite ?? "—"} •{" "}
                    {livraison.typeVehicule || t.unknown}
                  </small>
                </div>
              </label>
            ))}
          </div>
        )}

        <div className="livreur-assign-actions">
          <button
            type="button"
            className="livreur-cancel-button"
            onClick={onClose}
          >
            {t.cancel}
          </button>

          <button
            type="button"
            className="livreur-confirm-assign-button"
            onClick={onAssigner}
            disabled={
              assignationEnCours ||
              chargement ||
              !idLivraisonSelectionnee ||
              livraisons.length === 0
            }
          >
            <AppIcon name="assign" />
            {assignationEnCours ? t.assigning : t.assign}
          </button>
        </div>
      </section>
    </div>
  );
}

export default ModaleAssignationLivreur;