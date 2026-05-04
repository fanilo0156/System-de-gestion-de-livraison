import api from "./axios";

/**
 * Maka livreurs rehetra.
 */
export const getLivreursApi = async () => {
  const response = await api.get("/livreurs");
  return response.data;
};

/**
 * Maka livreurs disponibles ihany.
 * Raha tsy miasa tsara ny backend /livreurs/disponibles,
 * dia maka /livreurs rehetra aloha dia sivana frontend: disponible === 1.
 */
export const getLivreursDisponiblesApi = async () => {
  const response = await api.get("/livreurs");

  const payload = response.data;

  const list = Array.isArray(payload)
    ? payload
    : payload?.livreurs || payload?.data || payload?.result || [];

  return list.filter((livreur) => {
    const disponible =
      livreur?.disponible ??
      livreur?.available ??
      livreur?.isDisponible;

    return (
      disponible === 1 ||
      disponible === "1" ||
      disponible === true ||
      String(disponible).toLowerCase() === "true"
    );
  });
};

export const updateLivreurDisponibiliteApi = async (idLivreur, disponible) => {
  const response = await api.put(`/livreurs/${idLivreur}/disponible`, {
    disponible,
  });

  return response.data;
};