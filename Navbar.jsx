import Icon from "../auth/Icon";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";

function Navbar({ toggleSidebar }) {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          className="icon-button mobile-only"
          type="button"
          onClick={toggleSidebar}
          aria-label={t.openNavigation}
        >
          <Icon name="menu" size={22} />
        </button>

        <div className="brand-mark">
          <Icon name="truck" size={22} />
        </div>

        <div>
          <h1>{t.appName}</h1>
          <p>{user?.role === "livreur" ? t.livreur : t.admin}</p>
        </div>
      </div>


    </header>
  );
}

export default Navbar;