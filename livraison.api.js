import api from "./axios";

export function getLivraisonsApi() {
  return api.get("/livraisons");
}