import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/layout/Layout";
import { getLivraisonsApi } from "../../api/livraison.api";
import { useLanguage } from "../../hooks/useLanguage";
import adminTranslations from "../../i18n/admin.translations";
import "../../styles/admin.css";
import AppIcon from "../../components/common/AppIcon";
import { useAuth } from "../../hooks/useAuth";

import StatCard from "../../components/admin/StatCard";
import { normalizeLivraison } from "../../utils/normalizeLivraison";
import { getPriorityLabel } from "../../utils/formatPriority";
import { normalizeStatus, formatStatusLabel } from "../../utils/formatStatus";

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

  async function fetchLivraisons() {
    try {
      setLoading(true);
      setHasError(false);

      const response = await getLivraisonsApi();
      const data = response.data;

      const list = Array.isArray(data)
        ? data
        : data?.livraisons || data?.data || [];

      setLivraisons(list.map(normalizeLivraison));
    } catch (error) {
      console.log("DASHBOARD ERROR:", error.response?.data || error.message);
      setHasError(true);
      setLivraisons([]);
    } finally {
      setLoading(false);
    }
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

    const urgent = livraisons.filter(
      (item) => Number(item.priorite) === 5
    ).length;

    const transit = livraisons.filter(
      (item) => normalizeStatus(item.statut) === "transit"
    ).length;

    return { total, pending, delivered, urgent, transit };
  }, [livraisons]);

  const filteredLivraisons = useMemo(() => {
    return livraisons.filter((item) => {
      const status = normalizeStatus(item.statut);

      const matchFilter =
        filter === "all" ||
        status === filter ||
        (filter === "urgent" && Number(item.priorite) === 5);

      const matchSearch =
        !search ||
        String(item.id).toLowerCase().includes(search.toLowerCase()) ||
        String(item.nomLivraison).toLowerCase().includes(search.toLowerCase()) ||
        String(item.produits).toLowerCase().includes(search.toLowerCase()) ||
        String(item.destination).toLowerCase().includes(search.toLowerCase());

      return matchFilter && matchSearch;
    });
  }, [livraisons, filter, search]);

  return (
    <Layout>
      <div className="admin-dashboard">
        <div className="dashboard-header">
          <div>
            <h1>{t.dashboardTitle}</h1>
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
                <button className="admin-btn ghost" onClick={fetchLivraisons}>
                  <AppIcon name="refresh" />
                  {t.refresh}
                </button>

                {user?.role === "admin" && (
                  <button
                    className="admin-btn primary"
                    onClick={() => navigate("/admin/create-livraison")}
                  >
                    <AppIcon name="plus" />
                    {t.newDelivery}
                  </button>
                )}
              </div>
        </div>

        <section className="dashboard-hero">
          <div>
            <span>{t.dashboardTitle}</span>
            <h2>{t.overview}</h2>
            <p>{t.overviewSubtitle}</p>
          </div>

          <div className="last-update">
            <span>{t.lastUpdated}</span>
            <strong>{new Date().toLocaleString()}</strong>
          </div>
        </section>

        {loading && <div className="dashboard-notice">{t.loading}</div>}
        {hasError && <div className="dashboard-notice error">{t.error}</div>}

        <section className="admin-stats-grid">
          <StatCard
            icon="package"
            label={t.totalDeliveries}
            value={stats.total}
            color="blue"
            hint={t.totalDeliveries}
          />

          <StatCard
            icon="clock"
            label={t.pendingDeliveries}
            value={stats.pending}
            color="orange"
            hint={t.pending}
          />

          <StatCard
            icon="check"
            label={t.deliveredDeliveries}
            value={stats.delivered}
            color="green"
            hint={t.delivered}
          />

          <StatCard
            icon="alert"
            label={t.urgentDeliveries}
            value={stats.urgent}
            color="red"
            hint={t.urgent}
          />
        </section>

        <section className="dashboard-grid">
          <div className="dashboard-card table-card">
            <div className="table-toolbar">
              <div className="table-search">
                <AppIcon name="refresh" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.searchPlaceholder}
                />
              </div>

              <div className="filter-tabs">
                {[
                  ["all", t.all],
                  ["pending", t.pending],
                  ["transit", "En cours"],
                  ["delivered", t.delivered],
                  ["urgent", t.urgent],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    className={filter === value ? "active" : ""}
                    onClick={() => setFilter(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <table className="delivery-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nom livraison</th>
                  <th>Produits</th>
                  <th>Quantité</th>
                  <th>{t.destination}</th>
                  <th>{t.status}</th>
                  <th>{t.priority}</th>
                  <th>{t.date}</th>
                </tr>
              </thead>

              <tbody>
                {filteredLivraisons.length === 0 && !loading ? (
                  <tr>
                    <td colSpan="8" className="empty-row">
                      {t.empty}
                    </td>
                  </tr>
                ) : (
                  filteredLivraisons.slice(0, 8).map((item) => (
                    <tr key={item.id}>
                      <td className="delivery-id">#{item.id}</td>

                      <td>{item.nomLivraison}</td>

                      <td className="products-cell">{item.produits}</td>

                      <td>{item.quantite}</td>

                      <td>{item.destination}</td>

                      <td>
                        <span
                          className={`status-badge ${normalizeStatus(
                            item.statut
                          )}`}
                        >
                          {formatStatusLabel(item.statut)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`priority-badge priority-${item.priorite}`}
                        >
                          {getPriorityLabel(item.priorite)} ({item.priorite})
                        </span>
                      </td>

                      <td>
                        {item.date
                          ? new Date(item.date).toLocaleDateString()
                          : "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="dashboard-card">
            <div className="section-title">{t.repartition}</div>

            <div className="dashboard-donut">
              <div className="donut-circle">
                <strong>{stats.total}</strong>
                <span>Total</span>
              </div>

              <div className="donut-legend">
                <p>
                  <span className="dot green"></span>
                  {t.delivered}: {stats.delivered}
                </p>
                <p>
                  <span className="dot orange"></span>
                  {t.pending}: {stats.pending}
                </p>
                <p>
                  <span className="dot red"></span>
                  {t.urgent}: {stats.urgent}
                </p>
                <p>
                  <span className="dot blue"></span>
                  En cours: {stats.transit}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

export default Dashboard;