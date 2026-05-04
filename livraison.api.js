import api from "./axios";

export function getLivraisonsApi() {
  return api.get("/livraisons");
}

export function getTodayLivraisonsApi() {
  return api.get("/livraisons/today");
}

export function getLivraisonsByDateApi(date) {
  return api.get(`/livraisons/by-date?date=${date}`);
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

export function assignLivreurApi(idLivraison, idLivreur) {
  return api.put(`/livraisons/${idLivraison}/assign`, { idLivreur });
}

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