const db = require("../config/db");
const userModel = require("./utilisateur.model");

// =======================
// CREATE LIVRAISON
// =======================
const createLivraison = (data, callback) => {
  const sql = `
    INSERT INTO livraison 
    (nomLivraison, destination, poids, priorite,  typeVehicule, statut, score, datePrevueLivraison, description, idAdmin)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [
    data.nomLivraison,
    data.destination,
    data.poids,
    data.priorite,
    data.typeVehicule,
    data.statut || "en_attente",
    data.score,
    data.datePrevueLivraison,
    data.description || null,
    data.idAdmin
  ], callback);
};

// =======================
// GET ALL
// =======================
const getAllLivraisons = (callback) => {
  db.query(
    `
    SELECT 
      l.idlivraison,
      l.nomLivraison,
      l.destination,
      l.poids,
      l.priorite,
      l.typeVehicule,
      l.statut,
      l.dateCreation,
      l.datePrevueLivraison,
      l.description,
      l.idLivreur,

      GROUP_CONCAT(
        CONCAT(p.nom, ' x', ll.quantite)
        SEPARATOR ', '
      ) AS produits,

      COALESCE(SUM(ll.quantite), 0) AS quantite,

      CONCAT(u.nom, ' ', u.prenom) AS nomLivreur

    FROM livraison l

    LEFT JOIN ligne_livraison ll 
      ON l.idlivraison = ll.idLivraison

    LEFT JOIN produit p 
      ON ll.idProduit = p.idProduit

    LEFT JOIN utilisateur u
      ON l.idLivreur = u.idutilisateur

    GROUP BY 
      l.idlivraison,
      l.nomLivraison,
      l.destination,
      l.poids,
      l.priorite,
      l.typeVehicule,
      l.statut,
      l.dateCreation,
      l.datePrevueLivraison,
      l.description,
      l.idLivreur

    ORDER BY l.idlivraison DESC
    `,
    callback
  );
};

// =======================
// GET BY ID
// =======================
const getLivraisonById = (id, callback) => {
  db.query("SELECT * FROM livraison WHERE idlivraison = ?", [id], callback);
};

// =======================
// UPDATE LIVRAISON
// =======================
const updateLivraison = (id, data, callback) => {
  const sql = `
    UPDATE livraison 
    SET nomLivraison = ?, 
        destination = ?, 
        poids = ?, 
        priorite = ?,
        statut = ?, 
        description = ?, 
        datePrevueLivraison = ?
    WHERE idlivraison = ?
  `;

  db.query(sql, [
    data.nomLivraison,
    data.destination,
    data.poids,
    data.priorite,
    data.statut,
    data.description,
    data.datePrevueLivraison,
    id
  ], callback);
};

// =======================
// DELETE
// =======================
const deleteLivraison = (id, callback) => {
  db.query("DELETE FROM livraison WHERE idlivraison = ?", [id], callback);
};

// =======================
// ASSIGN LIVREUR
// =======================
const assignLivreur = (id, idLivreur, callback) => {
  const sql = `
    UPDATE livraison 
    SET idLivreur = ?, statut = 'en_attente'
    WHERE idlivraison = ?
  `;
  db.query(sql, [idLivreur, id], callback);
};

// =======================
// UPDATE STATUT
// =======================
const updateStatut = (id, statut, callback) => {
  const sql = `
    UPDATE livraison
    SET statut = ?,
        dateHeureLivraison = IF(? = 'livre', NOW(), dateHeureLivraison)
    WHERE idlivraison = ?
  `;

  db.query(sql, [statut, statut, id], callback);
};

// =======================
// PROCHAINE LIVRAISON
// =======================
const getNextLivraison = (callback) => {
  const sql = `
    SELECT * FROM livraison
    WHERE statut = 'en_attente'
    ORDER BY 
      DATE(datePrevueLivraison) ASC,
      priorite DESC,
      datePrevueLivraison ASC
    LIMIT 1
  `;

  db.query(sql, callback);
};

// =======================
// LIVRAISONS TODAY
// =======================
const getTodayLivraisons = (callback) => {
  const sql = `
    SELECT * FROM livraison
    WHERE DATE(datePrevueLivraison) = CURDATE()
    AND statut = 'en_attente'
    ORDER BY datePrevueLivraison ASC
  `;

  db.query(sql, callback);
};

// =======================
// LIVRAISONS PAR DATE
// =======================
const getLivraisonsByDate = (date, callback) => {
  const sql = `
    SELECT * FROM livraison
    WHERE DATE(datePrevueLivraison) = ?
    ORDER BY datePrevueLivraison ASC
  `;

  db.query(sql, [date], callback);
};

// =======================
// HISTORIQUE
// =======================
const getHistoriqueLivraisons = (callback) => {
  const sql = `
SELECT 
  l.idlivraison AS idLivraison,
  l.nomLivraison,
  l.destination,
  l.poids,
  l.priorite,
  l.typeVehicule,
  l.statut,
  l.datePrevueLivraison,
  l.dateHeureLivraison,
  l.idLivreur,
  l.description,

  u.nom AS livreurNom,
  u.prenom AS livreurPrenom,

  GROUP_CONCAT(
    CONCAT(p.nom, ' x', ll.quantite)
    ORDER BY p.nom
    SEPARATOR ', '
  ) AS produits,

  COALESCE(SUM(ll.quantite), 0) AS quantite

FROM livraison l
LEFT JOIN utilisateur u
  ON u.idutilisateur = l.idLivreur

LEFT JOIN ligne_livraison ll
  ON ll.idLivraison = l.idlivraison

LEFT JOIN produit p
  ON p.idProduit = ll.idProduit

WHERE l.statut = 'livre'

GROUP BY 
  l.idlivraison,
  l.nomLivraison,
  l.destination,
  l.poids,
  l.priorite,
  l.typeVehicule,
  l.statut,
  l.datePrevueLivraison,
  l.dateHeureLivraison,
  l.idLivreur,
  l.description,
  u.nom,
  u.prenom

ORDER BY l.dateHeureLivraison DESC;
  `;

  db.query(sql, callback);
};

// =======================
// STATISTIQUES
// =======================
const getStatsLivraisons = (callback) => {
  const sql = `
    SELECT
      COUNT(CASE WHEN statut = 'en_attente' THEN 1 END) AS en_attente,
      COUNT(CASE WHEN statut = 'livre' THEN 1 END) AS termine,
      COUNT(CASE WHEN score >= 400 THEN 1 END) AS urgentes
    FROM livraison
  `;

  db.query(sql, (err, results) => {
    if (err) return callback(err);
    callback(null, results[0]);
  });
};

// =======================
// CHECK LIVRAISONS NON TERMINÉES
// =======================
const hasLivraisonsNonTerminees = (idLivreur, callback) => {
  const sql = `
    SELECT COUNT(*) as total
    FROM livraison
    WHERE idLivreur = ?
    AND statut != 'livre'
  `;

  db.query(sql, [idLivreur], (err, result) => {
    if (err) return callback(err);
    callback(null, result[0].total > 0);
  });
};

const getLivraisonsByLivreur = (idLivreur, callback) => {
  const sql = `
    SELECT * 
    FROM livraison
    WHERE idLivreur = ?
    ORDER BY datePrevueLivraison ASC
  `;

  db.query(sql, [idLivreur], callback);
};

//-------------

const checkLivreurDisponibilite = (idLivreur, callback) => {
  const sql = `
    SELECT COUNT(*) as total
    FROM livraison
    WHERE idLivreur = ?
    AND statut != 'livre'
  `;

  db.query(sql, [idLivreur], (err, result) => {
    if (err) return callback(err);

    const total = result[0].total;

    if (total === 0) {
      // dispo
      userModel.setDisponible(idLivreur, true, callback);
    } else {
      // mbola busy
      userModel.setDisponible(idLivreur, false, callback);
    }
  });
};

const countRemainingLivraisons = (idLivreur, callback) => {
  const sql = `
    SELECT COUNT(*) as total
    FROM livraison
    WHERE idLivreur = ?
    AND statut != 'livre'
  `;

  db.query(sql, [idLivreur], (err, result) => {
    if (err) return callback(err);

    callback(null, result[0].total > 0);
  });
};

const getHistoriqueByLivreur = (idLivreur, callback) => {
  const sql = `
    SELECT *
    FROM livraison
    WHERE statut = 'livre'
    AND idLivreur = ?
    ORDER BY dateHeureLivraison DESC
  `;

  db.query(sql, [idLivreur], callback);
};

module.exports = {
  createLivraison,
  getAllLivraisons,
  getLivraisonById,
  updateLivraison,
  deleteLivraison,
  updateStatut,
  assignLivreur,
  getNextLivraison,
  getTodayLivraisons,
  getLivraisonsByDate,
  getHistoriqueLivraisons,
  getStatsLivraisons,
  hasLivraisonsNonTerminees,
  getLivraisonsByLivreur,
  checkLivreurDisponibilite,
  countRemainingLivraisons,
  getHistoriqueByLivreur,
};