function LivraisonEditModal({ t, editForm, setEditForm, onUpdate }) {
  return (
    <form className="modal-form">
      <label>
        {t.deliveryName}
        <input
          value={editForm.nomLivraison}
          onChange={(e) =>
            setEditForm({ ...editForm, nomLivraison: e.target.value })
          }
        />
      </label>

      <label>
        {t.destination}
        <input
          value={editForm.destination}
          onChange={(e) =>
            setEditForm({ ...editForm, destination: e.target.value })
          }
        />
      </label>

      <label>
        {t.priority}
        <select
          value={editForm.priorite}
          onChange={(e) =>
            setEditForm({ ...editForm, priorite: Number(e.target.value) })
          }
        >
          <option value="5">{t.priorityVeryUrgent}</option>
          <option value="4">{t.priorityUrgent}</option>
          <option value="3">{t.priorityNormal}</option>
          <option value="2">{t.priorityLow}</option>
          <option value="1">{t.priorityVeryLow}</option>
        </select>
      </label>

      <label>
        {t.status}
        <select
          value={editForm.statut}
          onChange={(e) =>
            setEditForm({ ...editForm, statut: e.target.value })
          }
        >
          <option value="en_attente">{t.en_attente}</option>
          <option value="en_cours">{t.en_cours}</option>
          <option value="livre">{t.livre}</option>
        </select>
      </label>

      <label>
        {t.plannedDate}
        <input
          type="date"
          value={editForm.datePrevueLivraison}
          onChange={(e) =>
            setEditForm({
              ...editForm,
              datePrevueLivraison: e.target.value,
            })
          }
        />
      </label>

      <button type="button" className="modal-primary-btn" onClick={onUpdate}>
        {t.save || "Enregistrer"}
      </button>
    </form>
  );
}

export default LivraisonEditModal;