function LivraisonAssignModal({
  t,
  livreursDisponibles,
  selectedLivreur,
  setSelectedLivreur,
  onAssign,
}) {
  return (
    <div className="modal-details">
      <label>
        {t.availableDriver}

        <select
          value={selectedLivreur}
          onChange={(e) => setSelectedLivreur(e.target.value)}
        >
          <option value="">{t.chooseDriver}</option>

          {livreursDisponibles.map((livreur) => (
            <option
              key={livreur.idutilisateur || livreur.idLivreur || livreur.id}
              value={livreur.idutilisateur || livreur.idLivreur || livreur.id}
            >
              {livreur.nom} {livreur.prenom}
            </option>
          ))}
        </select>
      </label>

      <button type="button" className="modal-primary-btn" onClick={onAssign}>
        {t.assign}
      </button>
    </div>
  );
}

export default LivraisonAssignModal;