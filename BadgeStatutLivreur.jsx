import AppIcon from "../common/AppIcon";

import {
  obtenirClasseStatutLivreur,
  obtenirIconeStatutLivreur,
  obtenirLibelleStatutLivreur,
} from "../../utils/gestionLivreur.utils";

function BadgeStatutLivreur({ disponible, t }) {
  const className = obtenirClasseStatutLivreur(disponible);

  return (
    <span className={`livreur-status-badge ${className}`}>
      <AppIcon name={obtenirIconeStatutLivreur(disponible)} />
      {obtenirLibelleStatutLivreur(disponible, t)}
    </span>
  );
}

export default BadgeStatutLivreur;