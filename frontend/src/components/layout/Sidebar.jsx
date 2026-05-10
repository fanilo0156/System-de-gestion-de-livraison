import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";

import Icon from "../auth/Icon";

import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { useTheme } from "../../hooks/useTheme";

function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [panel, setPanel] = useState(null);

  const role = String(user?.role || "admin").toLowerCase();
  const isLivreur = role === "livreur";

  const sidebarTitle = isLivreur ? "Espace Livreur" : "Admin Livraison";
  const roleLabel = isLivreur ? "Livreur" : "Administrateur";

  const adminMenu = [
    {
      to: "/admin/dashboard",
      label: t.dashboard || "Tableau de bord",
      icon: "dashboard",
    },
    {
      to: "/admin/livraisons",
      label: t.deliveries || "Livraisons",
      icon: "truck",
    },
    {
      to: "/admin/create-livraison",
      label: t.createDelivery || "Créer une livraison",
      icon: "plus",
    },
    {
      to: "/admin/historique",
      label: t.history || "Historique",
      icon: "history",
    },
    {
      to: "/admin/gestion-livreur",
      label: t.driversManagement || "Gestion livreurs",
      icon: "drivers",
    },
  ];

  const livreurMenu = [
    {
      to: "/livreur/dashboard",
      label: t.dashboard || "Tableau de bord",
      icon: "dashboard",
    },
    {
      to: "/livreur/mes-livraisons",
      label: t.myDeliveries || "Mes livraisons",
      icon: "truck",
    },
    {
      to: "/livreur/historique",
      label: t.history || "Historique",
      icon: "history",
    },
  ];

  const menus = isLivreur ? livreurMenu : adminMenu;

  function closeMobile() {
    if (setMobileOpen) {
      setMobileOpen(false);
    }
  }

  function handleLogout() {
    try {
      if (typeof logout === "function") {
        logout();
      }

      localStorage.removeItem("token");
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      localStorage.removeItem("authUser");

      sessionStorage.removeItem("token");
      sessionStorage.removeItem("authToken");
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("authUser");

      setMenuOpen(false);
      setPanel(null);

      if (setMobileOpen) {
        setMobileOpen(false);
      }

      navigate("/login", { replace: true });
    } catch (error) {
      console.log("LOGOUT ERROR:", error);
      navigate("/login", { replace: true });
    }
  }

  return (
    <>
      <aside
        className={`sidebar ${collapsed ? "collapsed" : ""} ${
          mobileOpen ? "mobile-open" : ""
        }`}
      >
        <div className="sidebar-header">
          {!collapsed && <span>{sidebarTitle}</span>}

          <button
            className="icon-button desktop-only"
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={t.collapseSidebar || "Réduire la navigation"}
          >
            <Icon name={collapsed ? "chevronRight" : "chevronLeft"} size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {menus.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={closeMobile}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
              title={item.label}
            >
              <Icon name={item.icon} size={20} />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-profile-zone">
          {menuOpen && !collapsed && (
            <div className="profile-menu">
              <button
                type="button"
                onClick={() =>
                  setPanel(panel === "settings" ? null : "settings")
                }
              >
                <Icon name="settings" />
                <span>{t.settings || "Paramètres"}</span>
              </button>

              {panel === "settings" && (
                <div className="profile-submenu">
                  <button type="button" onClick={toggleTheme}>
                    <Icon name={theme === "dark" ? "sun" : "moon"} />
                    <span>
                      {theme === "dark"
                        ? t.lightMode || "Mode clair"
                        : t.darkMode || "Mode sombre"}
                    </span>
                  </button>

                  <label className="sidebar-language">
                    <Icon name="globe" />
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                    >
                      <option value="fr">Français</option>
                      <option value="mg">Malagasy</option>
                      <option value="en">English</option>
                    </select>
                  </label>
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  setPanel(panel === "profile" ? null : "profile")
                }
              >
                <Icon name="user" />
                <span>{t.profile || "Profil"}</span>
              </button>

              {panel === "profile" && (
                <div className="profile-submenu">
                  <div className="profile-info">
                    <p>
                      <strong>{t.name || "Nom"} :</strong>{" "}
                      {user?.nom || user?.name || "-"}
                    </p>

                    <p>
                      <strong>{t.firstName || "Prénom"} :</strong>{" "}
                      {user?.prenom || "-"}
                    </p>

                    <p>
                      <strong>{t.email || "Email"} :</strong>{" "}
                      {user?.email || "-"}
                    </p>

                    <p>
                      <strong>{t.role || "Rôle"} :</strong> {roleLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="danger"
                    onClick={handleLogout}
                  >
                    <Icon name="logout" />
                    <span>{t.logout || "Se déconnecter"}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className="sidebar-user-button"
            onClick={() => setMenuOpen(!menuOpen)}
            title={user?.nom || user?.name || t.profile || "Profil"}
          >
            <div className="sidebar-avatar">
              {user?.photo ? (
                <img src={user.photo} alt="Profil" />
              ) : (
                <Icon name="user" size={20} />
              )}
            </div>

            {!collapsed && (
              <div>
                <strong>{user?.nom || user?.name || "Utilisateur"}</strong>
                <p>{roleLabel}</p>
              </div>
            )}
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label={t.closeNavigation || "Fermer la navigation"}
        />
      )}
    </>
  );
}

export default Sidebar;