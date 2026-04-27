import AppIcon from "../common/AppIcon";

function LivraisonToolbar({
  t,
  search,
  setSearch,
  selectedDate,
  setSelectedDate,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  sortBy,
  setSortBy,
  onToday,
  onDateChange,
  onReset,
}) {
  return (
    <div className="livraison-toolbar">
      <div className="livraison-search">
        <AppIcon name="search" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.searchPlaceholder}
        />
      </div>

      <div className="livraison-filter-grid">
        <div className="filter-box">
          <label>{t.filterStatus}</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">{t.all}</option>
            <option value="pending">{t.en_attente}</option>
            <option value="transit">{t.en_cours}</option>
            <option value="delivered">{t.livre}</option>
          </select>
        </div>

        <div className="filter-box">
          <label>{t.filterPriority}</label>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">{t.all}</option>
            <option value="5">{t.priorityVeryUrgent}</option>
            <option value="4">{t.priorityUrgent}</option>
            <option value="3">{t.priorityNormal}</option>
            <option value="2">{t.priorityLow}</option>
            <option value="1">{t.priorityVeryLow}</option>
          </select>
        </div>

        <div className="filter-box">
          <label>{t.sortBy}</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date">{t.date}</option>
            <option value="priority">{t.priority}</option>
          </select>
        </div>

        <div className="filter-box">
          <label>{t.date}</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              onDateChange(e.target.value);
            }}
          />
        </div>

        <div className="filter-box">
          <label>{t.today}</label>
          <button type="button" onClick={onToday}>
            {t.today}
          </button>
        </div>

        <div className="filter-box">
          <label>{t.reset}</label>
          <button type="button" onClick={onReset}>
            {t.reset}
          </button>
        </div>
      </div>
    </div>
  );
}

export default LivraisonToolbar;