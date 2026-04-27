import { formatStatusLabel } from "../../utils/formatStatus";
import { getPriorityLabel } from "../../utils/formatPriority";

function LivraisonViewModal({ t, livraison }) {
  return (
    <div className="modal-details">
      <p>
        <strong>{t.deliveryName} :</strong> {livraison.nomLivraison}
      </p>

      <p>
        <strong>{t.destination} :</strong> {livraison.destination}
      </p>

      <p>
        <strong>{t.priority} :</strong> {getPriorityLabel(livraison.priorite)} (
        {livraison.priorite})
      </p>

      <p>
        <strong>{t.status} :</strong> {formatStatusLabel(livraison.statut)}
      </p>

      <p>
        <strong>{t.plannedDate} :</strong>{" "}
        {livraison.date ? new Date(livraison.date).toLocaleDateString() : "-"}
      </p>

      <p>
        <strong>Livreur :</strong> {livraison.livreur || t.notAssigned}
      </p>

      <p>
        <strong>{t.products} :</strong> {livraison.produits}
      </p>

      <p>
        <strong>{t.quantity} :</strong> {livraison.quantite}
      </p>
    </div>
  );
}

export default LivraisonViewModal;