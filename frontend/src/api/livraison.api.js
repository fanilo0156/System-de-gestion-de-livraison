import api from "./axios";

/* =========================================================
   HELPERS
========================================================= */

function getListFromPayload(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.livraisons)) return payload.livraisons;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.result)) return payload.result;

  return [];
}

function isDeliveredStatus(statut) {
  const value = String(statut || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return value === "livre" || value === "delivered" || value === "termine";
}

function isLivraisonSansLivreur(livraison) {
  const idLivreur =
    livraison?.idLivreur ??
    livraison?.id_livreur ??
    livraison?.idlivreur ??
    livraison?.livreurId;

  return (
    (idLivreur === 0 ||
      idLivreur === "0" ||
      idLivreur === null ||
      idLivreur === undefined ||
      idLivreur === "") &&
    !isDeliveredStatus(livraison?.statut)
  );
}

/* =========================================================
   ANCIENNES FONCTIONS AVEC SUFFIX Api
   Gardées pour ne pas casser les pages déjà faites
========================================================= */

export function getTodayLivraisonsApi() {
  return api.get("/livraisons/today");
}

export function getLivraisonsByDateApi(date) {
  return api.get("/livraisons/by-date", {
    params: { date },
  });
}

export function deleteLivraisonApi(id) {
  return api.delete(`/livraisons/${id}`);
}

export function updateLivraisonApi(idLivraison, data) {
  return api.put(`/livraisons/${idLivraison}`, data);
}

export function createLivraisonApi(data) {
  return api.post("/livraisons", data);
}

/**
 * Assigner un livreur à une livraison.
 * Backend:
 * PUT /api/livraisons/:idLivraison/assign
 */
export function assignLivreurApi(idLivraison, idLivreur) {
  return api.put(`/livraisons/${idLivraison}/assign`, {
    idLivreur: Number(idLivreur),
  });
}

/**
 * Maka ireo livraisons mbola tsy manana livreur.
 * Ampiasaina ao amin'ny GestionLivreur rehefa manao assignation.
 */
export async function getLivraisonsSansLivreurApi() {
  const response = await api.get("/livraisons");
  const list = getListFromPayload(response.data);

  return list.filter(isLivraisonSansLivreur);
}

/* =========================================================
   FONCTIONS QUI RETOURNENT DIRECTEMENT response.data
   Ampiasaina amin'ireo pages vaovao
========================================================= */

export const getLivraisons = async () => {
  const response = await api.get("/livraisons");
  return response.data;
};

export const getLivraisonById = async (idLivraison) => {
  const response = await api.get(`/livraisons/${idLivraison}`);
  return response.data;
};

export const getHistoriqueLivraisons = async () => {
  const response = await api.get("/livraisons/historique");
  return response.data;
};

export const getTodayLivraisons = async () => {
  const response = await api.get("/livraisons/today");
  return response.data;
};

export const getLivraisonsByDate = async (date) => {
  const response = await api.get("/livraisons/by-date", {
    params: { date },
  });

  return response.data;
};

export const getLivraisonStats = async () => {
  const response = await api.get("/livraisons/stats");
  return response.data;
};

export const updateLivraisonStatut = async (idLivraison, statut) => {
  const response = await api.put(`/livraisons/${idLivraison}/statut`, {
    statut,
  });

  return response.data;
};

/**
 * Version directe response.data raha misy page hafa mila azy.
 */
export const assignLivreur = async (idLivraison, idLivreur) => {
  const response = await api.put(`/livraisons/${idLivraison}/assign`, {
    idLivreur: Number(idLivreur),
  });

  return response.data;
};

export function updateStatutLivraisonApi(idLivraison, statut) {
  return api.put(`/livraisons/${idLivraison}/statut`, { statut });
}

export const getNextLivraisonApi = () => api.get("/livraisons/next");

export function getLivraisonsApi() {
  return api.get("/livraisons");
}