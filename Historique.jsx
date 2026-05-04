import React, { useEffect, useMemo, useState } from "react";

import Layout from "../../components/layout/Layout";
import { getHistoriqueLivraisons } from "../../api/livraison.api";
import historiqueTranslations from "../../i18n/historique.translate";
import { useLanguage } from "../../hooks/useLanguage";
import "../../styles/historique.css";

const modalTranslations = {
  fr: {
    modalTitle: "Détails de la livraison",
    close: "Fermer",
    deliveryName: "Nom livraison",
    destination: "Destination",
    priority: "Priorité",
    status: "Statut",
    plannedDate: "Date prévue",
    deliveryDate: "Date de livraison",
    livreur: "Livreur",
    products: "Produits",
    quantity: "Quantité",
    vehicleType: "Type véhicule",
    weight: "Poids",
    description: "Description",
    delivered: "Livré",
    unknown: "Non renseigné",
    noDescription: "Aucune description",
    kg: "kg",
  },

  mg: {
    modalTitle: "Antsipirian’ny livraison",
    close: "Hikatona",
    deliveryName: "Anaran’ny livraison",
    destination: "Toerana aleha",
    priority: "Laharam-pahamehana",
    status: "Sata",
    plannedDate: "Daty kasaina",
    deliveryDate: "Daty nanaterana",
    livreur: "Livreur nanao azy",
    products: "Entana / vokatra",
    quantity: "Isany",
    vehicleType: "Karazana fiara",
    weight: "Lanja",
    description: "Fanazavana",
    delivered: "Vita",
    unknown: "Tsy voafaritra",
    noDescription: "Tsy misy fanazavana",
    kg: "kg",
  },

  en: {
    modalTitle: "Delivery details",
    close: "Close",
    deliveryName: "Delivery name",
    destination: "Destination",
    priority: "Priority",
    status: "Status",
    plannedDate: "Planned date",
    deliveryDate: "Delivery date",
    livreur: "Courier",
    products: "Products",
    quantity: "Quantity",
    vehicleType: "Vehicle type",
    weight: "Weight",
    description: "Description",
    delivered: "Delivered",
    unknown: "Not provided",
    noDescription: "No description",
    kg: "kg",
  },
};

function Icon({ name, size = 18 }) {
  const base = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };

  const icons = {
    history: (
      <svg {...base}>
        <path d="M3 12a9 9 0 1 0 3-6.7" />
        <path d="M3 4v6h6" />
        <path d="M12 7v5l4 2" />
      </svg>
    ),

    check: (
      <svg {...base}>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </svg>
    ),

    inbox: (
      <svg {...base}>
        <path d="M22 12h-6l-2 3h-4l-2-3H2" />
        <path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6Z" />
      </svg>
    ),

    alert: (
      <svg {...base}>
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
        <path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      </svg>
    ),

    car: (
      <svg {...base}>
        <path d="M5 11 7 6h10l2 5" />
        <rect x="3" y="11" width="18" height="7" rx="2" />
        <circle cx="7" cy="18" r="2" />
        <circle cx="17" cy="18" r="2" />
      </svg>
    ),

    eye: (
      <svg {...base}>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),

    close: (
      <svg {...base}>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    ),
  };

  return icons[name] || icons.history;
}

function getCurrentLanguage(languageContext) {
  const language = languageContext?.language || languageContext?.lang;

  if (historiqueTranslations[language]) {
    return language;
  }

  try {
    const savedLanguage =
      localStorage.getItem("language") ||
      localStorage.getItem("delivery_admin_language");

    if (historiqueTranslations[savedLanguage]) {
      return savedLanguage;
    }
  } catch {
    return "fr";
  }

  return "fr";
}

function getResponseList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.livraisons)) return payload.livraisons;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.result)) return payload.result;

  return [];
}

function normalizeDate(value) {
  if (!value || value === "0000-00-00 00:00:00") {
    return "";
  }

  return value;
}

function normalizeProducts(value) {
  if (!value) return "";

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        const nom =
          item.nom ||
          item.nomProduit ||
          item.produit ||
          item.designation ||
          item.libelle ||
          "";

        const quantite = item.quantite || item.qty || item.quantity;

        return quantite ? `${nom} x${quantite}` : nom;
      })
      .filter(Boolean)
      .join(", ");
  }

  return String(value);
}

function normalizeHistoryItem(item) {
  return {
    id:
      item?.idlivraison ??
      item?.idLivraison ??
      item?.id_livraison ??
      item?.id ??
      "",

    nomLivraison:
      item?.nomLivraison ??
      item?.nom_livraison ??
      item?.nom ??
      "",

    destination: item?.destination ?? "",

    datePrevueLivraison: normalizeDate(
      item?.datePrevueLivraison ??
        item?.date_prevue_livraison ??
        item?.datePrevue ??
        item?.date_prevue
    ),

    dateHeureLivraison: normalizeDate(
      item?.dateHeureLivraison ??
        item?.date_heure_livraison ??
        item?.dateLivraison ??
        item?.date_livraison
    ),

    statut: item?.statut ?? "livre",

    typeVehicule:
      item?.typeVehicule ??
      item?.type_vehicule ??
      "",

    poids: item?.poids ?? null,
    priorite: item?.priorite ?? null,
    description: item?.description ?? "",

    produits: normalizeProducts(
      item?.produits ??
        item?.produit ??
        item?.products ??
        item?.listeProduits ??
        item?.produitsLivraison
    ),

    quantite:
      item?.quantite ??
      item?.quantiteTotale ??
      item?.totalQuantite ??
      item?.quantity ??
      null,

    idLivreur:
      item?.idLivreur ??
      item?.id_livreur ??
      null,

    livreurNom:
      item?.livreurNom ??
      item?.livreur_nom ??
      item?.nomLivreur ??
      item?.nom_livreur ??
      "",

    livreurPrenom:
      item?.livreurPrenom ??
      item?.livreur_prenom ??
      item?.prenomLivreur ??
      item?.prenom_livreur ??
      "",
  };
}

function isDeliveredStatus(statut) {
  const value = String(statut || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return value === "livre" || value === "delivered" || value === "termine";
}

function formatDateTime(value, language) {
  if (!value) return "—";

  const normalized = String(value).replace(" ", "T");
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(language === "mg" ? "fr-FR" : language, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatDateOnly(value, language) {
  if (!value) return "—";

  const normalized = String(value).replace(" ", "T");
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(language === "mg" ? "fr-FR" : language, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getVehicleLabel(typeVehicule, t) {
  const value = String(typeVehicule || "").toLowerCase();

  if (value.includes("moto")) return t.motorcycle;
  if (value.includes("camion") && !value.includes("camionnette")) return t.truck;

  if (
    value.includes("camionnette") ||
    value.includes("fourgon") ||
    value.includes("van")
  ) {
    return t.van;
  }

  if (value.includes("voiture") || value.includes("car")) {
    return t.car;
  }

  return typeVehicule || t.unknown;
}

function getLivreurName(item, t) {
  const fullName = `${item.livreurNom || ""} ${item.livreurPrenom || ""}`.trim();

  if (fullName) return fullName;
  if (item.idLivreur) return `#${item.idLivreur}`;

  return t.unknown;
}

function getPriorityLabel(priority, language) {
  const value = Number(priority);

  const labels = {
    fr: {
      5: "Très urgent",
      4: "Urgent",
      3: "Normal",
      2: "Faible",
      1: "Très faible",
    },
    mg: {
      5: "Maika be",
      4: "Maika",
      3: "Mahazatra",
      2: "Ambany",
      1: "Ambany be",
    },
    en: {
      5: "Very urgent",
      4: "Urgent",
      3: "Normal",
      2: "Low",
      1: "Very low",
    },
  };

  return labels[language]?.[value] || priority || "—";
}

function StatCard({ icon, label, value }) {
  return (
    <article className="historique-stat-card">
      <div className="historique-stat-icon">
        <Icon name={icon} />
      </div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function LoadingSkeleton() {
  return (
    <section className="historique-table-card historique-skeleton-card">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="historique-skeleton-row" />
      ))}
    </section>
  );
}

function EmptyState({ t }) {
  return (
    <section className="historique-empty-state">
      <div className="historique-empty-icon">
        <Icon name="inbox" size={42} />
      </div>

      <h3>{t.empty}</h3>
    </section>
  );
}

function ErrorNotice({ message }) {
  if (!message) return null;

  return (
    <div className="historique-notice" role="alert">
      <Icon name="alert" />
      <span>{message}</span>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="historique-modal-row">
      <strong>{label} :</strong>
      <span>{value || "—"}</span>
    </div>
  );
}

function LivraisonDetailModal({ livraison, language, t, modalT, onClose }) {
  if (!livraison) return null;

  return (
    <div className="historique-modal-overlay" onClick={onClose}>
      <section
        className="historique-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="historique-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="historique-modal-header">
          <h2 id="historique-detail-title">{modalT.modalTitle}</h2>

          <button
            type="button"
            className="historique-modal-close"
            onClick={onClose}
            aria-label={modalT.close}
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="historique-modal-content">
          <DetailRow
            label={modalT.deliveryName}
            value={livraison.nomLivraison || modalT.unknown}
          />

          <DetailRow
            label={modalT.destination}
            value={livraison.destination || modalT.unknown}
          />

          <DetailRow
            label={modalT.priority}
            value={`${getPriorityLabel(livraison.priorite, language)}${
              livraison.priorite ? ` (${livraison.priorite})` : ""
            }`}
          />

          <DetailRow label={modalT.status} value={modalT.delivered} />

          <DetailRow
            label={modalT.plannedDate}
            value={formatDateOnly(livraison.datePrevueLivraison, language)}
          />

          <DetailRow
            label={modalT.deliveryDate}
            value={formatDateTime(livraison.dateHeureLivraison, language)}
          />

          <DetailRow
            label={modalT.livreur}
            value={getLivreurName(livraison, modalT)}
          />

          <DetailRow
            label={modalT.products}
            value={livraison.produits || modalT.unknown}
          />

          <DetailRow
            label={modalT.quantity}
            value={
              livraison.quantite !== null && livraison.quantite !== undefined
                ? livraison.quantite
                : "—"
            }
          />

          <DetailRow
            label={modalT.vehicleType}
            value={getVehicleLabel(livraison.typeVehicule, t)}
          />

          <DetailRow
            label={modalT.weight}
            value={
              livraison.poids !== null && livraison.poids !== undefined
                ? `${livraison.poids} ${modalT.kg}`
                : "—"
            }
          />

          <DetailRow
            label={modalT.description}
            value={livraison.description || modalT.noDescription}
          />
        </div>
      </section>
    </div>
  );
}

function HistoryTable({ history, language, t, onViewDetails }) {
  if (!history.length) {
    return <EmptyState t={t} />;
  }

  return (
    <section className="historique-table-card">
      <div className="historique-table-scroll">
        <table className="historique-table">
          <thead>
            <tr>
              <th>{t.deliveryName}</th>
              <th>{t.destination}</th>
              <th>{t.plannedDate}</th>
              <th>{t.deliveryDate}</th>
              <th>{t.status}</th>
              <th>{t.vehicleType}</th>
              <th>{t.weight}</th>
              <th>{t.priority}</th>
              <th>{t.livreur}</th>
              <th>{t.viewDetails}</th>
            </tr>
          </thead>

          <tbody>
            {history.map((item) => (
              <tr key={item.id}>
                <td>
                  <strong className="historique-delivery-name">
                    {item.nomLivraison || t.unknown}
                  </strong>

                  <span className="historique-description">
                    {item.description || t.noDescription}
                  </span>
                </td>

                <td>{item.destination || t.unknown}</td>

                <td>{formatDateOnly(item.datePrevueLivraison, language)}</td>

                <td>{formatDateTime(item.dateHeureLivraison, language)}</td>

                <td>
                  <span className="historique-badge">{t.delivered}</span>
                </td>

                <td>
                  <span className="historique-chip">
                    <Icon name="car" />
                    {getVehicleLabel(item.typeVehicule, t)}
                  </span>
                </td>

                <td>
                  {item.poids !== null && item.poids !== undefined
                    ? `${item.poids} ${t.kg}`
                    : "—"}
                </td>

                <td>{item.priorite ?? "—"}</td>

                <td>{getLivreurName(item, t)}</td>

                <td>
                  <button
                    type="button"
                    className="historique-details-link"
                    onClick={() => onViewDetails(item)}
                  >
                    <Icon name="eye" />
                    {t.viewDetails}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Historique() {
  const languageContext = useLanguage();
  const language = getCurrentLanguage(languageContext);
  const t = historiqueTranslations[language] || historiqueTranslations.fr;
  const modalT = modalTranslations[language] || modalTranslations.fr;

  const [history, setHistory] = useState([]);
  const [selectedLivraison, setSelectedLivraison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadHistory() {
      try {
        setLoading(true);
        setErrorMessage("");

        const payload = await getHistoriqueLivraisons();

        const list = getResponseList(payload)
          .map(normalizeHistoryItem)
          .filter((item) => isDeliveredStatus(item.statut));

        if (mounted) {
          setHistory(list);
        }
      } catch (error) {
        console.error("Erreur chargement historique:", error);

        if (mounted) {
          setHistory([]);
          setErrorMessage(t.error);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      mounted = false;
    };
  }, [t.error]);

  const sortedHistory = useMemo(() => {
    return [...history].sort((a, b) => {
      const dateA = new Date(
        String(a.dateHeureLivraison || "").replace(" ", "T")
      ).getTime();

      const dateB = new Date(
        String(b.dateHeureLivraison || "").replace(" ", "T")
      ).getTime();

      return (
        (Number.isNaN(dateB) ? 0 : dateB) -
        (Number.isNaN(dateA) ? 0 : dateA)
      );
    });
  }, [history]);

  const latestDeliveryDate = sortedHistory[0]?.dateHeureLivraison
    ? formatDateTime(sortedHistory[0].dateHeureLivraison, language)
    : "—";

  const latestVehicle = sortedHistory[0]?.typeVehicule
    ? getVehicleLabel(sortedHistory[0].typeVehicule, t)
    : "—";

  return (
    <Layout>
      <main className="historique-page">
        <section className="historique-hero">
          <span className="historique-eyebrow">{t.history}</span>

          <h2>{t.pageTitle}</h2>
          <p>{t.pageSubtitle}</p>
        </section>

        <section
          className="historique-stats-grid"
          aria-label="Résumé historique"
        >
          <StatCard
            icon="check"
            label={t.totalCompleted}
            value={sortedHistory.length}
          />

          <StatCard
            icon="history"
            label={t.latestDelivery}
            value={latestDeliveryDate}
          />

          <StatCard icon="car" label={t.vehicle} value={latestVehicle} />
        </section>

        <ErrorNotice message={errorMessage} />

        {loading ? (
          <LoadingSkeleton />
        ) : (
          <HistoryTable
            history={sortedHistory}
            language={language}
            t={t}
            onViewDetails={setSelectedLivraison}
          />
        )}

        <LivraisonDetailModal
          livraison={selectedLivraison}
          language={language}
          t={t}
          modalT={modalT}
          onClose={() => setSelectedLivraison(null)}
        />
      </main>
    </Layout>
  );
}