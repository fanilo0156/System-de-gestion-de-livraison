import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/layout/Layout";
import { getLivraisonsApi } from "../../api/livraison.api";
import { useLanguage } from "../../hooks/useLanguage";
import adminTranslations from "../../i18n/admin.translations";
import "../../styles/admin.css";

function Icon({ name }) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  const icons = {
    package: (
      <svg {...props}>
        <path d="M21 16V8a2 2 0 0 0-1-1.73L13 2.27a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="M3.3 7 12 12l8.7-5" />
        <path d="M12 22V12" />
      </svg>
    ),
    clock: (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
    check: (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </svg>
    ),
    alert: (
      <svg {...props}>
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
        <path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      </svg>
    ),
    search: (
      <svg {...props}>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
    ),
    refresh: (
      <svg {...props}>
        <path d="M21 12a9 9 0 0 1-15.5 6.3" />
        <path d="M3 12a9 9 0 0 1 15.5-6.3" />
        <path d="M3 4v6h6" />
        <path d="M21 20v-6h-6" />
      </svg>
    ),
    plus: (
      <svg {...props}>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </svg>
    ),
  };

  return icons[name] || icons.package;
}

function normalizeLivraison(item) {
  const statut = String(item?.statut || item?.status || "en_attente").toLowerCase();

  const priorite = Number(
    item?.priorite ??
    item?.priority ??
    item?.niveauPriorite ??
    3
  );

  return {
    id: item?.idlivraison || item?.idLivraison || item?.id || item?.numero || "-",
    destination: item?.destination || item?.dest || item?.adresse_livraison || "-",
    statut,
    priorite,
    date:
      item?.datePrevueLivraison ||
      item?.date_prevue_livraison ||
      item?.date_livraison ||
      item?.dateLivraison ||
      item?.created_at ||
      item?.date ||
      null,
  };
}

function getPriorityLabel(priority) {
  const priorities = {
    5: "Très urgent",
    4: "Urgent",
    3: "Normal",
    2: "Faible",
    1: "Très faible",
  };

  return priorities[Number(priority)] || "-";
}

function normalizeStatus(statut) {
  const value = String(statut || "").toLowerCase();

  if (
    ["livre", "livrée", "livree", "delivered", "termine", "terminé"].includes(
      value
    )
  ) {
    return "delivered";
  }

  if (
    ["en_transit", "transit", "encours", "en cours", "en livraison"].includes(
      value
    )
  ) {
    return "transit";
  }

  return "pending";
}

function StatCard({ icon, label, value, color, hint }) {
  return (
    <div className={`admin-stat-card ${color}`}>
      <div className="admin-stat-top">
        <div className={`admin-stat-icon ${color}`}>
          <Icon name={icon} />
        </div>
      </div>

      <strong>{value}</strong>
      <span>{label}</span>
      <small>{hint}</small>
    </div>
  );
}

function Dashboard() {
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

    return { total, pending, delivered, urgent };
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
        item.destination.toLowerCase().includes(search.toLowerCase());

      return matchFilter && matchSearch;
    });
  }, [livraisons, filter, search]);

  return (
    <Layout>
      <div className="admin-dashboard">
        <div className="dashboard-header">
          <div>
            <h1>{t.dashboardTitle}</h1>
            <p>{new Date().toLocaleDateString(language === "en" ? "en-US" : "fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}</p>
          </div>

          <div className="dashboard-actions">
            <button className="admin-btn ghost" onClick={fetchLivraisons}>
              <Icon name="refresh" />
              {t.refresh}
            </button>

            <button
              className="admin-btn primary"
              onClick={() => navigate("/admin/create-livraison")}
            >
              <Icon name="plus" />
              {t.newDelivery}
            </button>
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
                <Icon name="search" />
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
                  ["transit", t.transit],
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
                  <th>{t.destination}</th>
                  <th>{t.status}</th>
                  <th>{t.priority}</th>
                  <th>{t.date}</th>
                </tr>
              </thead>

              <tbody>
                {filteredLivraisons.length === 0 && !loading ? (
                  <tr>
                    <td colSpan="5" className="empty-row">
                      {t.empty}
                    </td>
                  </tr>
                ) : (
                  filteredLivraisons.slice(0, 8).map((item) => (
                    <tr key={item.id}>
                      <td className="delivery-id">#{item.id}</td>
                      <td>{item.destination}</td>
                      <td>
                        <span className={`status-badge ${normalizeStatus(item.statut)}`}>
                          {item.statut}
                        </span>
                      </td>
                      <td>
                        <span className={`priority-badge priority-${item.priorite}`}>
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
                <p><span className="dot green"></span>{t.delivered}: {stats.delivered}</p>
                <p><span className="dot orange"></span>{t.pending}: {stats.pending}</p>
                <p><span className="dot red"></span>{t.urgent}: {stats.urgent}</p>
                <p><span className="dot blue"></span>{t.transit}: {
                  livraisons.filter((item) => normalizeStatus(item.statut) === "transit").length
                }</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

export default Dashboard;