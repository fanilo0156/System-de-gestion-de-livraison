import Icon from "../auth/Icon";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";

function Navbar({ toggleSidebar }) {
  const { user } = useAuth();
  const { t } = useLanguage();

  const role = String(user?.role || "").toLowerCase();
  const isLivreur = role === "livreur";

  const appTitle = isLivreur ? "Espace Livreur" : "Admin Livraison";
  const roleLabel = isLivreur ? "Livreur" : "Administrateur";

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          className="icon-button mobile-only"
          type="button"
          onClick={toggleSidebar}
          aria-label={t.openNavigation || "Ouvrir la navigation"}
        >
          <Icon name="menu" size={22} />
        </button>

        <div className="brand-mark">
          <Icon name="truck" size={22} />
        </div>

        <div>
          <h1>{appTitle}</h1>
          <p>{roleLabel}</p>
        </div>
      </div>
    </header>
  );
}

export default Navbar;