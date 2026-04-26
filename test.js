import api from "./axios";

export const testAPI = () => {
  return api.get("/livraisons");
};