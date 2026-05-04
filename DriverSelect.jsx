import AppIcon from "../common/AppIcon";

function DriverSelect({ livreurs, idLivreur, errors, t, onChange }) {
  return (
    <section className="create-card">
      <div className="section-header">
        <div className="section-icon">
          <AppIcon name="drivers" />
        </div>

        <div>
          <h2>{t.driverSection}</h2>
          <p>{t.driverHelp}</p>
        </div>
      </div>

      <label className={`form-field ${errors.idLivreur ? "has-error" : ""}`}>
        <span>{t.selectDriver}</span>

        <select value={idLivreur} onChange={(e) => onChange(e.target.value)}>
          <option value="">— {t.selectDriver} —</option>

          {livreurs.map((livreur) => (
            <option key={livreur.id} value={livreur.id}>
              {livreur.nom} {livreur.prenom}
              {livreur.email ? ` - ${livreur.email}` : ""}
            </option>
          ))}
        </select>

        {errors.idLivreur && <em>{errors.idLivreur}</em>}

        {!errors.idLivreur && livreurs.length === 0 && (
          <em>
            {t.noAvailableDriver || "Aucun livreur disponible pour le moment."}
          </em>
        )}
      </label>
    </section>
  );
}

export default DriverSelect;