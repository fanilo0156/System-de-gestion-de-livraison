import AppIcon from "../common/AppIcon";
import { priorityOptions } from "../../utils/createLivraison.utils";

function DeliveryInfoFields({ form, errors, t, onChange }) {
  return (
    <section className="create-card">
      <div className="section-header">
        <div className="section-icon">
          <AppIcon name="truck" />
        </div>

        <div>
          <h2>{t.deliveryInfo}</h2>
          <p>{t.deliveryInfoHelp}</p>
        </div>
      </div>

      <div className="form-grid">
        <label
          className={`form-field ${errors.nomLivraison ? "has-error" : ""}`}
        >
          <span>{t.deliveryName}</span>
          <input
            value={form.nomLivraison}
            onChange={(e) => onChange("nomLivraison", e.target.value)}
            placeholder={t.deliveryNamePlaceholder}
          />
          {errors.nomLivraison && <em>{errors.nomLivraison}</em>}
        </label>

        <label className={`form-field ${errors.destination ? "has-error" : ""}`}>
          <span>{t.destination}</span>
          <input
            value={form.destination}
            onChange={(e) => onChange("destination", e.target.value)}
            placeholder={t.destinationPlaceholder}
          />
          {errors.destination && <em>{errors.destination}</em>}
        </label>

        <label
          className={`form-field ${
            errors.datePrevueLivraison ? "has-error" : ""
          }`}
        >
          <span>{t.plannedDate}</span>
          <input
            type="datetime-local"
            value={form.datePrevueLivraison}
            onChange={(e) => onChange("datePrevueLivraison", e.target.value)}
          />
          {errors.datePrevueLivraison && (
            <em>{errors.datePrevueLivraison}</em>
          )}
        </label>

        <label className={`form-field ${errors.priorite ? "has-error" : ""}`}>
          <span>{t.priority}</span>
          <select
            value={form.priorite}
            onChange={(e) => onChange("priorite", Number(e.target.value))}
          >
            {priorityOptions(t).map((priority) => (
              <option key={priority.value} value={priority.value}>
                {priority.label}
              </option>
            ))}
          </select>
          {errors.priorite && <em>{errors.priorite}</em>}
        </label>

        <label className="form-field full">
          <span>{t.description}</span>
          <textarea
            value={form.description}
            onChange={(e) => onChange("description", e.target.value)}
            placeholder={t.descriptionPlaceholder}
            rows="4"
          />
        </label>
      </div>
    </section>
  );
}

export default DeliveryInfoFields;