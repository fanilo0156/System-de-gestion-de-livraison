import { useEffect, useState } from "react";
import Layout from "../../components/layout/Layout";
import { useLanguage } from "../../hooks/useLanguage";
import livraisonTranslations from "../../i18n/livraison.translations";
import LivraisonToolbar from "../../components/livraison/LivraisonToolbar";
import LivraisonTable from "../../components/livraison/LivraisonTable";
import LivraisonViewModal from "../../components/livraison/LivraisonViewModal";
import LivraisonAssignModal from "../../components/livraison/LivraisonAssignModal";
import LivraisonEditModal from "../../components/livraison/LivraisonEditModal";
import {
  getLivraisonsApi,
  getTodayLivraisonsApi,
  getLivraisonsByDateApi,
  deleteLivraisonApi,
  assignLivreurApi,
  updateLivraisonApi,
} from "../../api/livraison.api";
import { getLivreursDisponiblesApi } from "../../api/livreur.api";
import { normalizeLivraison } from "../../utils/normalizeLivraison";
import { useLivraisonFilters } from "../../hooks/useLivraisonFilters";
import "../../styles/livraison.css";

function Livraisons() {
  const { language } = useLanguage();
  const t = livraisonTranslations[language] || livraisonTranslations.fr;

  const [livraisons, setLivraisons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const [selectedLivraison, setSelectedLivraison] = useState(null);
  const [modalType, setModalType] = useState(null);

  const [livreursDisponibles, setLivreursDisponibles] = useState([]);
  const [selectedLivreur, setSelectedLivreur] = useState("");

  const [editForm, setEditForm] = useState({
    nomLivraison: "",
    destination: "",
    priorite: 3,
    statut: "en_attente",
    datePrevueLivraison: "",
  });

  const {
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
  } = useLivraisonFilters(livraisons, loadAllLivraisons);

  async function loadAllLivraisons() {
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
      console.log("LIVRAISONS ERROR:", error.response?.data || error.message);
      setHasError(true);
      setLivraisons([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadTodayLivraisons() {
    try {
      setLoading(true);
      setHasError(false);
      setSelectedDate("");

      const response = await getTodayLivraisonsApi();
      const data = response.data;
      const list = Array.isArray(data)
        ? data
        : data?.livraisons || data?.data || [];

      setLivraisons(list.map(normalizeLivraison));
    } catch (error) {
      console.log("TODAY ERROR:", error.response?.data || error.message);
      setHasError(true);
      setLivraisons([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadByDate(date) {
    if (!date) return;

    try {
      setLoading(true);
      setHasError(false);

      const response = await getLivraisonsByDateApi(date);
      const data = response.data;
      const list = Array.isArray(data)
        ? data
        : data?.livraisons || data?.data || [];

      setLivraisons(list.map(normalizeLivraison));
    } catch (error) {
      console.log("BY DATE ERROR:", error.response?.data || error.message);
      setHasError(true);
      setLivraisons([]);
    } finally {
      setLoading(false);
    }
  }

  async function openModal(type, livraison) {
    setSelectedLivraison(livraison);
    setModalType(type);

    if (type === "assign") {
      setSelectedLivreur("");

      try {
        const response = await getLivreursDisponiblesApi();
        const data = response.data;
        const list = Array.isArray(data)
          ? data
          : data?.livreurs || data?.data || [];

        setLivreursDisponibles(list);
      } catch (error) {
        console.log(
          "LIVREURS DISPONIBLES ERROR:",
          error.response?.data || error.message
        );
        setLivreursDisponibles([]);
      }
    }

    if (type === "edit") {
      setEditForm({
        nomLivraison: livraison.nomLivraison || "",
        destination: livraison.destination || "",
        priorite: livraison.priorite || 3,
        statut: livraison.statut || "en_attente",
        datePrevueLivraison: livraison.date
          ? String(livraison.date).slice(0, 10)
          : "",
      });
    }
  }

  function closeModal() {
    setSelectedLivraison(null);
    setModalType(null);
    setSelectedLivreur("");
  }

  async function handleDelete(id) {
    const ok = window.confirm(t.confirmDelete || "Supprimer cette livraison ?");
    if (!ok) return;

    try {
      await deleteLivraisonApi(id);
      setLivraisons((prev) => prev.filter((item) => item.id !== id));
      closeModal();
    } catch (error) {
      console.log("DELETE ERROR:", error.response?.data || error.message);
      alert(t.deleteError || "Suppression impossible.");
    }
  }

  async function handleAssignLivreur() {
    if (!selectedLivreur || !selectedLivraison) return;

    try {
      await assignLivreurApi(selectedLivraison.id, selectedLivreur);
      closeModal();
      loadAllLivraisons();
    } catch (error) {
      console.log("ASSIGN ERROR:", error.response?.data || error.message);
      alert(t.assignError || "Assignation impossible.");
    }
  }

  async function handleUpdateLivraison() {
    if (!selectedLivraison) return;

    try {
      await updateLivraisonApi(selectedLivraison.id, {
        nomLivraison: editForm.nomLivraison,
        destination: editForm.destination,
        priorite: Number(editForm.priorite),
        statut: editForm.statut,
        datePrevueLivraison: editForm.datePrevueLivraison,
      });

      closeModal();
      loadAllLivraisons();
    } catch (error) {
      console.log("UPDATE ERROR:", error.response?.data || error.message);
      alert(t.updateError || "Modification impossible.");
    }
  }

  useEffect(() => {
    loadAllLivraisons();
  }, []);

  return (
    <Layout>
      <div className="livraison-page">
        <div className="livraison-header">
          <div>
            <h1>{t.pageTitle}</h1>
            <p>{t.pageSubtitle}</p>
          </div>
        </div>

        <LivraisonToolbar
          t={t}
          search={search}
          setSearch={setSearch}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          onToday={loadTodayLivraisons}
          onDateChange={loadByDate}
          onReset={handleResetFilters}
        />

        {loading && <div className="livraison-notice">{t.loading}</div>}
        {hasError && <div className="livraison-notice error">{t.error}</div>}

        <LivraisonTable
          t={t}
          livraisons={filteredLivraisons}
          loading={loading}
          onView={(item) => openModal("view", item)}
          onAssign={(item) => openModal("assign", item)}
          onEdit={(item) => openModal("edit", item)}
          onDelete={handleDelete}
        />

        {modalType && selectedLivraison && (
          <div className="modal-backdrop" onClick={closeModal}>
            <div className="action-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>
                  {modalType === "view" && t.detailsTitle}
                  {modalType === "assign" && t.assignTitle}
                  {modalType === "edit" && t.editTitle}
                </h2>

                <button type="button" onClick={closeModal}>
                  ×
                </button>
              </div>

              {modalType === "view" && (
                <LivraisonViewModal t={t} livraison={selectedLivraison} />
              )}

              {modalType === "assign" && (
                <LivraisonAssignModal
                  t={t}
                  livreursDisponibles={livreursDisponibles}
                  selectedLivreur={selectedLivreur}
                  setSelectedLivreur={setSelectedLivreur}
                  onAssign={handleAssignLivreur}
                />
              )}

              {modalType === "edit" && (
                <LivraisonEditModal
                  t={t}
                  editForm={editForm}
                  setEditForm={setEditForm}
                  onUpdate={handleUpdateLivraison}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Livraisons;