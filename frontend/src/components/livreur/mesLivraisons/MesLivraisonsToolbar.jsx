import AppIcon from "../../common/AppIcon";

function FiltreButton({ value, label, count, filtre, setFiltre }) {
  const isActive = filtre === value;

  return (
    <button
      type="button"
      className={isActive ? "active" : ""}
      onClick={() => setFiltre(value)}
    >
      {label}

      {Number(count) > 0 && <span className="filter-count">{count}</span>}
    </button>
  );
}

function MesLivraisonsToolbar({
  t,
  recherche,
  setRecherche,
  filtre,
  setFiltre,
  statistiques,
}) {
  const filtres = [
    {
      value: "all",
      label: t.all || "Toutes",
      count: statistiques?.total,
    },
    {
      value: "pending",
      label: t.pending || "En attente",
      count: statistiques?.pending,
    },
    {
      value: "transit",
      label: t.inProgress || "En cours",
      count: statistiques?.transit,
    },
    {
      value: "today",
      label: t.today || "Aujourd’hui",
      count: statistiques?.today,
    },
    {
      value: "late",
      label: t.late || "En retard",
      count: statistiques?.late,
    },
  ];

  return (
    <div className="table-toolbar livreur-toolbar-wrap">
      <div className="table-search livreur-search-wide">
        <AppIcon name="search" />

        <input
          type="search"
          value={recherche}
          onChange={(event) => setRecherche(event.target.value)}
          placeholder={
            t.searchPlaceholder ||
            "Rechercher par livraison, destination, produit..."
          }
        />
      </div>

      <div className="filter-tabs">
        {filtres.map((item) => (
          <FiltreButton
            key={item.value}
            value={item.value}
            label={item.label}
            count={item.count}
            filtre={filtre}
            setFiltre={setFiltre}
          />
        ))}
      </div>
    </div>
  );
}

export default MesLivraisonsToolbar;