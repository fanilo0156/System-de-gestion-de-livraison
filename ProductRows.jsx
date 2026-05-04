import AppIcon from "../common/AppIcon";

function ProductRows({
  produits,
  productRows,
  productErrors,
  errors,
  t,
  onAddProduct,
  onRemoveProduct,
  onUpdateProduct,
}) {
  return (
    <section className="create-card">
      <div className="section-header section-header-between">
        <div className="section-title-group">
          <div className="section-icon">
            <AppIcon name="package" />
          </div>

          <div>
            <h2>{t.productsSection}</h2>
            <p>{t.productsHelp}</p>
          </div>
        </div>

        <button className="add-button" type="button" onClick={onAddProduct}>
          <AppIcon name="plus" />
          {t.addProduct}
        </button>
      </div>

      {errors.products && <p className="section-error">{errors.products}</p>}

      <div className="products-list">
        {productRows.map((row) => (
          <div className="product-row" key={row.rowId}>
            <label
              className={`form-field ${
                productErrors[row.rowId]?.idProduit ? "has-error" : ""
              }`}
            >
              <span>{t.selectProduct}</span>

              <select
                value={row.idProduit}
                onChange={(e) =>
                  onUpdateProduct(row.rowId, "idProduit", e.target.value)
                }
              >
                <option value="">— {t.selectProduct} —</option>

                {produits.map((produit) => (
                  <option key={produit.id} value={produit.id}>
                    {produit.nom}
                  </option>
                ))}
              </select>

              {productErrors[row.rowId]?.idProduit && (
                <em>{productErrors[row.rowId].idProduit}</em>
              )}
            </label>

            <label
              className={`form-field ${
                productErrors[row.rowId]?.quantite ? "has-error" : ""
              }`}
            >
              <span>{t.quantity}</span>

              <input
                type="number"
                min="1"
                value={row.quantite}
                onChange={(e) =>
                  onUpdateProduct(row.rowId, "quantite", e.target.value)
                }
              />

              {productErrors[row.rowId]?.quantite && (
                <em>{productErrors[row.rowId].quantite}</em>
              )}
            </label>

            <button
              className="remove-button"
              type="button"
              onClick={() => onRemoveProduct(row.rowId)}
              disabled={productRows.length === 1}
            >
              {t.remove}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ProductRows;