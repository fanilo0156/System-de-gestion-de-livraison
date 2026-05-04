import AppIcon from "../common/AppIcon";

function BarreRechercheLivreur({ recherche, setRecherche, t }) {
  return (
    <section className="livreur-toolbar">
      <div className="livreur-search-box">
        <AppIcon name="search" />

        <input
          type="search"
          value={recherche}
          onChange={(event) => setRecherche(event.target.value)}
          placeholder={t.searchPlaceholder}
        />
      </div>
    </section>
  );
}

export default BarreRechercheLivreur;