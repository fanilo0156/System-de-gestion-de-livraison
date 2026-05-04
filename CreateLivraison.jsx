import { useNavigate } from "react-router-dom";

import Layout from "../../components/layout/Layout";
import AppIcon from "../../components/common/AppIcon";

import DeliveryInfoFields from "../../components/livraison/DeliveryInfoFields";
import ProductRows from "../../components/livraison/ProductRows";
import DriverSelect from "../../components/livraison/DriverSelect";

import { useLanguage } from "../../hooks/useLanguage";
import { useCreateLivraison } from "../../hooks/useCreateLivraison";

import createLivraisonTranslations from "../../i18n/createLivraison.translations";

import "../../styles/livraison.css";

function CreateLivraison() {
  const navigate = useNavigate();
  const { language } = useLanguage();

  const t =
    createLivraisonTranslations[language] || createLivraisonTranslations.fr;

  const {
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
  } = useCreateLivraison(t);

  return (
    <Layout>
      <main className="create-livraison-page">
        <section className="create-hero">
          <span>{t.createButton}</span>
          <h1>{t.pageTitle}</h1>
          <p>{t.pageSubtitle}</p>
        </section>

        {feedback.success && (
          <div className="livraison-notice success">{feedback.message}</div>
        )}

        {feedback.error && (
          <div className="livraison-notice error">{feedback.message}</div>
        )}

        <form className="create-layout" onSubmit={handleSubmit} noValidate>
          <DeliveryInfoFields
            form={form}
            errors={errors}
            t={t}
            onChange={updateForm}
          />

          <ProductRows
            produits={produits}
            productRows={productRows}
            productErrors={productErrors}
            errors={errors}
            t={t}
            onAddProduct={addProduct}
            onRemoveProduct={removeProduct}
            onUpdateProduct={updateProduct}
          />

          <DriverSelect
            livreurs={livreurs}
            idLivreur={idLivreur}
            errors={errors}
            t={t}
            onChange={updateLivreur}
          />

          <footer className="form-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={() => navigate("/admin/livraisons")}
              disabled={feedback.loading}
            >
              {t.cancel}
            </button>

            <button
              className="primary-button"
              type="submit"
              disabled={feedback.loading}
            >
              {feedback.loading ? (
                <AppIcon name="refresh" />
              ) : (
                <AppIcon name="check" />
              )}

              {feedback.loading ? t.loadingSubmit : t.createButton}
            </button>
          </footer>
        </form>
      </main>
    </Layout>
  );
}

export default CreateLivraison;