import { useMemo, useState } from "react";
import { normalizeStatus } from "../utils/formatStatus";

export function useLivraisonFilters(livraisons, loadAllLivraisons) {
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");

  function handleResetFilters() {
    setSearch("");
    setSelectedDate("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setSortBy("date");
    loadAllLivraisons();
  }

  const filteredLivraisons = useMemo(() => {
    return livraisons
      .filter((item) => {
        const keyword = search.toLowerCase();
        const status = normalizeStatus(item.statut);

        const matchSearch =
          !keyword ||
          String(item.id).toLowerCase().includes(keyword) ||
          String(item.nomLivraison).toLowerCase().includes(keyword) ||
          String(item.destination).toLowerCase().includes(keyword) ||
          String(item.produits).toLowerCase().includes(keyword) ||
          String(item.date).toLowerCase().includes(keyword);

        const matchStatus = statusFilter === "all" || status === statusFilter;

        const matchPriority =
          priorityFilter === "all" ||
          Number(item.priorite) === Number(priorityFilter);

        return matchSearch && matchStatus && matchPriority;
      })
      .sort((a, b) => {
        if (sortBy === "priority") {
          return Number(b.priorite) - Number(a.priorite);
        }

        const dateA = a.date ? new Date(a.date).getTime() : Infinity;
        const dateB = b.date ? new Date(b.date).getTime() : Infinity;

        return dateA - dateB;
      });
  }, [livraisons, search, statusFilter, priorityFilter, sortBy]);

  return {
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
    filteredLivraisons,
    handleResetFilters,
  };
}