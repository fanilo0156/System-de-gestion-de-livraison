import AppIcon from "../common/AppIcon";

function LivraisonActions({ livraison, onView, onAssign, onEdit, onDelete }) {
  return (
    <div className="table-actions icon-actions">
      <button type="button" title="Voir" onClick={() => onView(livraison)}>
        <AppIcon name="eye" />
      </button>

      <button
        type="button"
        title="Assigner"
        onClick={() => onAssign(livraison)}
      >
        <AppIcon name="truck" />
      </button>

      <button type="button" title="Modifier" onClick={() => onEdit(livraison)}>
        <AppIcon name="edit" />
      </button>

      <button
        type="button"
        title="Supprimer"
        className="danger"
        onClick={() => onDelete(livraison.id)}
      >
        <AppIcon name="trash" />
      </button>
    </div>
  );
}

export default LivraisonActions;