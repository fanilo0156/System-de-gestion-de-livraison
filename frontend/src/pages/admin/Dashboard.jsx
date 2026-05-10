import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Layout from "../../components/layout/Layout";
import AppIcon from "../../components/common/AppIcon";
import StatCard from "../../components/admin/StatCard";
import LivraisonPrioritaireCard from "../../components/livraison/LivraisonPrioritaireCard";

import { getLivraisonsApi } from "../../api/livraison.api";

import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { useLivraisonPrioritaire } from "../../hooks/useLivraisonPrioritaire";

import adminTranslations from "../../i18n/admin.translations";

import { normalizeLivraison } from "../../utils/normalizeLivraison";
import { getPriorityLabel } from "../../utils/formatPriority";
import { normalizeStatus, formatStatusLabel } from "../../utils/formatStatus";

import "../../styles/admin.css";

function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { language } = useLanguage();
  const t = adminTranslations[language] || adminTranslations.fr;

  const [livraisons, setLivraisons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const {
    livraisonPrioritaire,
    chargementPrioritaire,
    erreurPrioritaire,
    chargerLivraisonPrioritaire,
  } = useLivraisonPrioritaire();

  async function fetchLivraisons() {
    try {
      setLoading(true);
      setHasError(false);

      const response = await getLivraisonsApi();
      const data = response.data;

      const list = Array.isArray(data)
        ? data
        : data?.livraisons || data?.data || data?.result || [];

      setLivraisons(list.map(normalizeLivraison));
      setLastUpdate(new Date());
    } catch (error) {
      console.log("DASHBOARD ERROR:", error.response?.data || error.message);
      setHasError(true);
      setLivraisons([]);
    } finally {
      setLoading(false);
    }
  }

  async function refreshDashboard() {
    await fetchLivraisons();
    chargerLivraisonPrioritaire();
  }

  useEffect(() => {
    fetchLivraisons();
  }, []);

  const stats = useMemo(() => {
    const total = livraisons.length;

    const pending = livraisons.filter(
      (item) => normalizeStatus(item.statut) === "pending"
    ).length;

    const delivered = livraisons.filter(
      (item) => normalizeStatus(item.statut) === "delivered"
    ).length;

    const transit = livraisons.filter(
      (item) => normalizeStatus(item.statut) === "transit"
    ).length;

    const urgent = livraisons.filter(
      (item) => Number(item.priorite) >= 4
    ).length;

    return {
      total,
      pending,
      delivered,
      transit,
      urgent,
    };
  }, [livraisons]);

  const filteredLivraisons = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return livraisons.filter((item) => {
      const status = normalizeStatus(item.statut);

      const matchFilter =
        filter === "all" ||
        status === filter ||
        (filter === "urgent" && Number(item.priorite) >= 4);

      const matchSearch =
        !keyword ||
        String(item.id || "")
          .toLowerCase()
          .includes(keyword) ||
        String(item.idlivraison || "")
          .toLowerCase()
          .includes(keyword) ||
        String(item.nomLivraison || "")
          .toLowerCase()
          .includes(keyword) ||
        String(item.destination || "")
          .toLowerCase()
          .includes(keyword) ||
        String(item.produits || "")
          .toLowerCase()
          .includes(keyword) ||
        String(item.typeVehicule || "")
          .toLowerCase()
          .includes(keyword);

      return matchFilter && matchSearch;
    });
  }, [livraisons, filter, search]);

  return (
    <Layout>
      <div className="admin-dashboard">
        <div className="dashboard-header">
          <div>
            <h1>{t.dashboardTitle || "Tableau de bord"}</h1>

            <p>
              {new Date().toLocaleDateString(
                language === "en" ? "en-US" : "fr-FR",
                {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }
              )}
            </p>
          </div>

          <div className="dashboard-actions">
            <button
              type="button"
              className="admin-btn ghost"
              onClick={refreshDashboard}
              disabled={loading || chargementPrioritaire}
            >
              <AppIcon name="refresh" />
              {t.refresh || "Actualiser"}
            </button>

            {user?.role === "admin" && (
              <button
                type="button"
                className="admin-btn primary"
                onClick={() => navigate("/admin/create-livraison")}
              >
                <AppIcon name="plus" />
                {t.newDelivery || "Nouvelle livraison"}
              </button>
            )}
          </div>
        </div>

        <section className="dashboard-hero">
          <div>
            <span>{t.dashboardTitle || "Tableau de bord"}</span>
            <h2>{t.overview || "Vue d’ensemble des livraisons"}</h2>
            <p>
              {t.overviewSubtitle ||
                "Suivez les livraisons, les statuts, les urgences et les priorités."}
            </p>
          </div>

          <div className="last-update">
            <span>{t.lastUpdated || "Dernière mise à jour"}</span>
            <strong>{lastUpdate.toLocaleString()}</strong>
          </div>
        </section>

        {loading && (
          <div className="dashboard-notice">
            {t.loading || "Chargement des données..."}
          </div>
        )}

        {hasError && (
          <div className="dashboard-notice error">
            {t.error || "Erreur de chargement des données."}
          </div>
        )}

        <section className="admin-stats-grid">
          <StatCard
            icon="package"
            label={t.totalDeliveries || "Total livraisons"}
            value={stats.total}
            color="blue"
            hint={t.totalDeliveries || "Total livraisons"}
          />

          <StatCard
            icon="clock"
            label={t.pendingDeliveries || "En attente"}
            value={stats.pending}
            color="orange"
            hint={t.pending || "En attente"}
          />

          <StatCard
            icon="check"
            label={t.deliveredDeliveries || "Livrées"}
            value={stats.delivered}
            color="green"
            hint={t.delivered || "Livrées"}
          />

          <StatCard
            icon="alert"
            label={t.urgentDeliveries || "Urgentes"}
            value={stats.urgent}
            color="red"
            hint={t.urgent || "Urgentes"}
          />
        </section>

        <section className="dashboard-grid">
          <div className="dashboard-card">
            <div className="table-toolbar">
              <div className="table-search">
                <AppIcon name="search" />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={
                    t.searchPlaceholder ||
                    "Rechercher une livraison, destination, produit..."
                  }
                />
              </div>

              <div className="filter-tabs">
                <button
                  type="button"
                  className={filter === "all" ? "active" : ""}
                  onClick={() => setFilter("all")}
                >
                  {t.all || "Toutes"}
                </button>

                <button
                  type="button"
                  className={filter === "pending" ? "active" : ""}
                  onClick={() => setFilter("pending")}
                >
                  {t.pending || "En attente"}
                </button>

                <button
                  type="button"
                  className={filter === "transit" ? "active" : ""}
                  onClick={() => setFilter("transit")}
                >
                  {t.inProgress || "En cours"}
                </button>

                <button
                  type="button"
                  className={filter === "delivered" ? "active" : ""}
                  onClick={() => setFilter("delivered")}
                >
                  {t.delivered || "Livrées"}
                </button>

                <button
                  type="button"
                  className={filter === "urgent" ? "active" : ""}
                  onClick={() => setFilter("urgent")}
                >
                  {t.urgent || "Urgentes"}
                </button>
              </div>
            </div>

            <div className="admin-table-scroll">
              <table className="delivery-table">
                <thead>
                  <tr>
                    <th>{t.id || "ID"}</th>
                    <th>{t.deliveryName || "Livraison"}</th>
                    <th>{t.destination || "Destination"}</th>
                    <th>{t.products || "Produits"}</th>
                    <th>{t.status || "Statut"}</th>
                    <th>{t.priority || "Priorité"}</th>
                    <th>{t.vehicleType || "Véhicule"}</th>
                  </tr>
                </thead>

                <tbody>
                  {!loading &&
                    filteredLivraisons.map((livraison) => (
                      <tr key={livraison.id || livraison.idlivraison}>
                        <td className="delivery-id">
                          #{livraison.id || livraison.idlivraison}
                        </td>

                        <td>
                          <strong>
                            {livraison.nomLivraison ||
                              t.unknown ||
                              "Non renseigné"}
                          </strong>
                        </td>

                        <td>
                          {livraison.destination ||
                            t.unknown ||
                            "Non renseigné"}
                        </td>

                        <td className="products-cell">
                          {livraison.produits || "—"}
                        </td>

                        <td>
                          <span
                            className={`status-badge ${normalizeStatus(
                              livraison.statut
                            )}`}
                          >
                            {formatStatusLabel(livraison.statut)}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`priority-badge priority-${livraison.priorite}`}
                          >
                            {getPriorityLabel(livraison.priorite)} (
                            {livraison.priorite || "—"})
                          </span>
                        </td>

                        <td>{livraison.typeVehicule || "—"}</td>
                      </tr>
                    ))}

                  {!loading && filteredLivraisons.length === 0 && (
                    <tr>
                      <td colSpan="7" className="empty-row">
                        {t.empty || "Aucune livraison trouvée."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="dashboard-side-column">
                <LivraisonPrioritaireCard
                  livraison={livraisonPrioritaire}
                  loading={chargementPrioritaire}
                  error={erreurPrioritaire}
                  onRefresh={chargerLivraisonPrioritaire}
                />

            <div className="dashboard-card">
              <div className="section-title">
                {t.repartition || "Répartition"}
              </div>

              <div className="dashboard-donut">
                <div className="donut-circle">
                  <strong>{stats.total}</strong>
                  <span>Total</span>
                </div>

                <div className="donut-legend">
                  <p>
                    <span className="dot green"></span>
                    {t.delivered || "Livrées"}: {stats.delivered}
                  </p>

                  <p>
                    <span className="dot orange"></span>
                    {t.pending || "En attente"}: {stats.pending}
                  </p>

                  <p>
                    <span className="dot red"></span>
                    {t.urgent || "Urgentes"}: {stats.urgent}
                  </p>

                  <p>
                    <span className="dot blue"></span>
                    {t.inProgress || "En cours"}: {stats.transit}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

export default Dashboard;