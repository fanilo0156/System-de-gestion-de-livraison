import { useEffect, useState } from "react";

import { getProduitsApi } from "../api/produit.api";
import { getLivreursDisponiblesApi } from "../api/livreur.api";
import { createLivraisonApi, assignLivreurApi } from "../api/livraison.api";

import { getPayload, getList } from "../utils/apiResponse";

import {
  buildLivraisonPayload,
  createInitialFeedback,
  createInitialForm,
  createProductRow,
  getIdLivraisonFromResponse,
  isLivreurDisponible,
  normalizeLivreur,
  normalizeProduit,
  validateCreateLivraisonForm,
} from "../utils/createLivraison.utils";

export function useCreateLivraison(t) {
  const [produits, setProduits] = useState([]);
  const [livreurs, setLivreurs] = useState([]);

  const [form, setForm] = useState(createInitialForm());
  const [productRows, setProductRows] = useState([createProductRow()]);
  const [idLivreur, setIdLivreur] = useState("");

  const [errors, setErrors] = useState({});
  const [productErrors, setProductErrors] = useState({});
  const [feedback, setFeedback] = useState(createInitialFeedback());

  function clearFeedback() {
    setFeedback(createInitialFeedback());
  }

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [produitsResponse, livreursResponse] = await Promise.all([
          getProduitsApi(),
          getLivreursDisponiblesApi(),
        ]);

        const produitsData = getPayload(produitsResponse);
        const livreursData = getPayload(livreursResponse);

        const produitsList = getList(produitsData, ["produits"])
          .map(normalizeProduit)
          .filter((produit) => produit.id && produit.nom);

        const livreursList = getList(livreursData, [
          "livreurs",
          "users",
          "utilisateurs",
        ])
          .map(normalizeLivreur)
          .filter((livreur) => {
            const role = String(livreur.role || "").toLowerCase();

            return (
              livreur.id &&
              isLivreurDisponible(livreur) &&
              (role === "livreur" || role === "driver")
            );
          });

        setProduits(produitsList);
        setLivreurs(livreursList);
      } catch (error) {
        console.log("CREATE INIT ERROR:", error.response?.data || error.message);

        setFeedback({
          loading: false,
          success: false,
          error: true,
          message:
            error.response?.data?.message ||
            error.response?.data?.error ||
            t.apiErrorMessage,
        });
      }
    }

    loadInitialData();
  }, [t]);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    clearFeedback();
  }

  function updateProduct(rowId, field, value) {
    setProductRows((rows) =>
      rows.map((row) =>
        row.rowId === rowId ? { ...row, [field]: value } : row
      )
    );

    setProductErrors((current) => ({
      ...current,
      [rowId]: {
        ...current[rowId],
        [field]: undefined,
      },
    }));

    setErrors((current) => ({ ...current, products: undefined }));
    clearFeedback();
  }

  function addProduct() {
    setProductRows((rows) => [...rows, createProductRow()]);
  }

  function removeProduct(rowId) {
    setProductRows((rows) =>
      rows.length > 1 ? rows.filter((row) => row.rowId !== rowId) : rows
    );
  }

  function updateLivreur(value) {
    setIdLivreur(value);
    setErrors((current) => ({ ...current, idLivreur: undefined }));
    clearFeedback();
  }

  function resetForm() {
    setForm(createInitialForm());
    setProductRows([createProductRow()]);
    setIdLivreur("");
    setErrors({});
    setProductErrors({});
  }

  function validate() {
    const result = validateCreateLivraisonForm({
      form,
      productRows,
      idLivreur,
      t,
    });

    setErrors(result.errors);
    setProductErrors(result.productErrors);

    return result.isValid;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) return;

    const selectedLivreur = livreurs.find(
      (livreur) => String(livreur.id) === String(idLivreur)
    );

    if (!selectedLivreur || !isLivreurDisponible(selectedLivreur)) {
      setErrors((current) => ({
        ...current,
        idLivreur: t.driverRequired,
      }));

      setFeedback({
        loading: false,
        success: false,
        error: true,
        message:
          t.driverUnavailableError || "Ce livreur n’est pas disponible.",
      });

      return;
    }

    const payload = buildLivraisonPayload(form, productRows);
    const assignedLivreurId = idLivreur;

    try {
      setFeedback({
        loading: true,
        success: false,
        error: false,
        message: "",
      });

      const createResponse = await createLivraisonApi(payload);
      const createPayload = getPayload(createResponse);
      const idLivraison = getIdLivraisonFromResponse(createPayload);

      if (!idLivraison) {
        throw new Error("ID livraison introuvable dans la réponse backend.");
      }

      await assignLivreurApi(idLivraison, Number(assignedLivreurId));

      resetForm();

      setLivreurs((current) =>
        current.filter(
          (livreur) => String(livreur.id) !== String(assignedLivreurId)
        )
      );

      setFeedback({
        loading: false,
        success: true,
        error: false,
        message: t.successMessage,
      });
    } catch (error) {
      console.log(
        "CREATE LIVRAISON ERROR:",
        error.response?.data || error.message
      );

      setFeedback({
        loading: false,
        success: false,
        error: true,
        message:
          error.response?.data?.message ||
          error.response?.data?.error ||
          t.apiErrorMessage,
      });
    }
  }

  return {
    produits,
    livreurs,
    form,
    productRows,
    idLivreur,
    errors,
    productErrors,
    feedback,

    updateForm,
    updateProduct,
    addProduct,
    removeProduct,
    updateLivreur,
    handleSubmit,
  };
}