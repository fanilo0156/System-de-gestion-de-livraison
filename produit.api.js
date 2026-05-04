import api from "./axios";

export function getProduitsApi() {
  return api.get("/produits");
}