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

export function assignLivreurApi(idLivraison, idLivreur) {
  return api.put(`/livraisons/${idLivraison}/assign`, { idLivreur });
}

export function updateLivraisonApi(idLivraison, data) {
  return api.put(`/livraisons/${idLivraison}`, data);
}