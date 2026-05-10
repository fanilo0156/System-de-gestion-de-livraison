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

function HistoriqueLivreurToolbar({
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
      value: "today",
      label: t.today || "Aujourd’hui",
      count: statistiques?.today,
    },
    {
      value: "week",
      label: t.week || "Cette semaine",
      count: statistiques?.week,
    },
    {
      value: "month",
      label: t.month || "Ce mois",
      count: statistiques?.month,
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
          placeholder={t.searchPlaceholder}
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

export default HistoriqueLivreurToolbar;