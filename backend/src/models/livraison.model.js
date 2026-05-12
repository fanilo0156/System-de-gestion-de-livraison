const db = require("../config/db");
const userModel = require("./utilisateur.model");

// =======================
// CREATE LIVRAISON
// =======================
const createLivraison = (data, callback) => {
  const sql = `
    INSERT INTO livraison 
    (
      nomLivraison,
      destination,
      poids,
      priorite,
      typeVehicule,
      statut,
      score,
      datePrevueLivraison,
      description,
      idAdmin,
      idNoeudDestination
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      data.nomLivraison,
      data.destination,
      data.poids,
      data.priorite,
      data.typeVehicule,
      data.statut || "en_attente",
      data.score,
      data.datePrevueLivraison,
      data.description || null,
      data.idAdmin,
      data.idNoeudDestination || null,
    ],
    callback
  );
};

// =======================
// SELECT COMMUN AVEC ZONE DESTINATION
// =======================
const livraisonSelectWithZone = `
  l.idlivraison,
  l.nomLivraison,
  l.destination,
  l.poids,
  l.priorite,
  l.typeVehicule,
  l.statut,
  l.dateCreation,
  l.dateHeureLivraison,
  l.idAdmin,
  l.idLivreur,
  l.score,
  l.scoreFinal,
  l.distanceEstimee,
  l.dureeEstimee,
  l.coutRetard,
  l.datePrevueLivraison,
  l.description,
  l.idNoeudDestination,
  l.idItineraire,
  z.nomZone AS nomZoneDestination,
  z.latitude AS latitudeDestination,
  z.longitude AS longitudeDestination
`;

// =======================
// GET ALL
// =======================
const getAllLivraisons = (callback) => {
  db.query(
    `
    SELECT 
      ${livraisonSelectWithZone},

      GROUP_CONCAT(
        CONCAT(p.nom, ' x', ll.quantite)
        SEPARATOR ', '
      ) AS produits,

      COALESCE(SUM(ll.quantite), 0) AS quantite,

      CONCAT(u.nom, ' ', u.prenom) AS nomLivreur

    FROM livraison l

    LEFT JOIN zone z
      ON z.idZone = l.idNoeudDestination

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
      l.dateHeureLivraison,
      l.idAdmin,
      l.idLivreur,
      l.score,
      l.scoreFinal,
      l.distanceEstimee,
      l.dureeEstimee,
      l.coutRetard,
      l.datePrevueLivraison,
      l.description,
      l.idNoeudDestination,
      l.idItineraire,
      z.nomZone,
      z.latitude,
      z.longitude,
      u.nom,
      u.prenom

    ORDER BY l.idlivraison DESC
    `,
    callback
  );
};

// =======================
// GET BY ID
// =======================
const getLivraisonById = (id, callback) => {
  const sql = `
    SELECT
      ${livraisonSelectWithZone}
    FROM livraison l
    LEFT JOIN zone z
      ON z.idZone = l.idNoeudDestination
    WHERE l.idlivraison = ?
  `;

  db.query(sql, [id], callback);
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
        datePrevueLivraison = ?,
        idNoeudDestination = COALESCE(?, idNoeudDestination)
    WHERE idlivraison = ?
  `;

  db.query(
    sql,
    [
      data.nomLivraison,
      data.destination,
      data.poids,
      data.priorite,
      data.statut,
      data.description,
      data.datePrevueLivraison,
      data.idNoeudDestination ?? null,
      id,
    ],
    callback
  );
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
// LIVRAISONS TODAY
// =======================
const getTodayLivraisons = (callback) => {
  const sql = `
    SELECT
      ${livraisonSelectWithZone}
    FROM livraison l
    LEFT JOIN zone z
      ON z.idZone = l.idNoeudDestination
    WHERE DATE(l.datePrevueLivraison) = CURDATE()
    AND l.statut = 'en_attente'
    ORDER BY l.datePrevueLivraison ASC
  `;

  db.query(sql, callback);
};

// =======================
// LIVRAISONS PAR DATE
// =======================
const getLivraisonsByDate = (date, callback) => {
  const sql = `
    SELECT
      ${livraisonSelectWithZone}
    FROM livraison l
    LEFT JOIN zone z
      ON z.idZone = l.idNoeudDestination
    WHERE DATE(l.datePrevueLivraison) = ?
    ORDER BY l.datePrevueLivraison ASC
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
  l.idNoeudDestination,
  z.nomZone AS nomZoneDestination,
  z.latitude AS latitudeDestination,
  z.longitude AS longitudeDestination,

  u.nom AS livreurNom,
  u.prenom AS livreurPrenom,

  GROUP_CONCAT(
    CONCAT(p.nom, ' x', ll.quantite)
    ORDER BY p.nom
    SEPARATOR ', '
  ) AS produits,

  COALESCE(SUM(ll.quantite), 0) AS quantite

FROM livraison l
LEFT JOIN zone z
  ON z.idZone = l.idNoeudDestination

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
  l.idNoeudDestination,
  z.nomZone,
  z.latitude,
  z.longitude,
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
  console.log("MODEL getLivraisonsByLivreur idLivreur =", idLivreur);
  db.query(
    `
    SELECT 
      ${livraisonSelectWithZone},

      COALESCE(
        GROUP_CONCAT(
          CONCAT(p.nom, ' x', ll.quantite)
          SEPARATOR ', '
        ),
        ''
      ) AS produits,

      COALESCE(
        GROUP_CONCAT(
          CONCAT(
            p.nom, '|',
            ll.quantite, '|',
            COALESCE(p.poids, 0), '|',
            COALESCE(ll.quantite * p.poids, 0)
          )
          SEPARATOR ';;'
        ),
        ''
      ) AS produitsDetails,

      COALESCE(SUM(ll.quantite), 0) AS quantite,

      COALESCE(CONCAT(u.nom, ' ', u.prenom), '') AS nomLivreur

    FROM livraison l

    LEFT JOIN zone z
      ON z.idZone = l.idNoeudDestination

    LEFT JOIN ligne_livraison ll 
      ON l.idlivraison = ll.idLivraison

    LEFT JOIN produit p 
      ON ll.idProduit = p.idProduit

    LEFT JOIN utilisateur u
      ON l.idLivreur = u.idutilisateur

    WHERE l.idLivreur = ?

    GROUP BY 
      l.idlivraison,
      l.destination,
      l.poids,
      l.priorite,
      l.typeVehicule,
      l.statut,
      l.dateCreation,
      l.dateHeureLivraison,
      l.idAdmin,
      l.idLivreur,
      l.score,
      l.scoreFinal,
      l.distanceEstimee,
      l.dureeEstimee,
      l.coutRetard,
      l.datePrevueLivraison,
      l.nomLivraison,
      l.description,
      l.idNoeudDestination,
      l.idItineraire,
      z.nomZone,
      z.latitude,
      z.longitude,
      u.nom,
      u.prenom

    ORDER BY l.idlivraison DESC
    `,
    [idLivreur],
    callback
  );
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
      userModel.setDisponible(idLivreur, true, callback);
    } else {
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
    SELECT
      ${livraisonSelectWithZone}
    FROM livraison l
    LEFT JOIN zone z
      ON z.idZone = l.idNoeudDestination
    WHERE l.statut = 'livre'
    AND l.idLivreur = ?
    ORDER BY l.dateHeureLivraison DESC
  `;

  db.query(sql, [idLivreur], callback);
};

// =======================
// LIVRAISONS ACTIVES POUR PRIORITY QUEUE
// Admin  : toutes les livraisons actives
// Livreur: uniquement ses livraisons actives
// =======================
const getActiveLivraisons = (idLivreur, callback) => {
  let sql = `
    SELECT
      ${livraisonSelectWithZone}
    FROM livraison l
    LEFT JOIN zone z
      ON z.idZone = l.idNoeudDestination
    WHERE l.statut IN ('en_attente', 'en_cours')
  `;

  const params = [];

  if (idLivreur) {
    sql += ` AND l.idLivreur = ?`;
    params.push(idLivreur);
  }

  sql += ` ORDER BY l.idlivraison DESC`;

  db.query(sql, params, callback);
};

// =======================
// COUNT LIVRAISONS ACTIVES PAR LIVREUR
// Active = en_attente + en_cours
// =======================
const countActiveLivraisonsByLivreur = (idLivreur, callback) => {
  const sql = `
    SELECT COUNT(*) AS total
    FROM livraison
    WHERE idLivreur = ?
    AND statut IN ('en_attente', 'en_cours')
  `;

  db.query(sql, [idLivreur], (err, results) => {
    if (err) return callback(err);

    callback(null, Number(results[0]?.total || 0));
  });
};

// =======================
// COUNT LIVRAISONS EN COURS PAR LIVREUR
// excludeId permet de ne pas compter la livraison actuelle
// =======================
const countEnCoursLivraisonsByLivreur = (
  idLivreur,
  excludeIdLivraison,
  callback
) => {
  let sql = `
    SELECT COUNT(*) AS total
    FROM livraison
    WHERE idLivreur = ?
    AND statut = 'en_cours'
  `;

  const params = [idLivreur];

  if (excludeIdLivraison) {
    sql += ` AND idlivraison != ?`;
    params.push(excludeIdLivraison);
  }

  db.query(sql, params, (err, results) => {
    if (err) return callback(err);

    callback(null, Number(results[0]?.total || 0));
  });
};

// =======================
// LIVRAISONS ACTIVES LIVREUR POUR TRAJECTOIRE
// Utilisé par Dijkstra / organisation trajectoire
// =======================
const getLivraisonsTrajectoireByLivreur = (idLivreur, callback) => {
  const sql = `
    SELECT
      l.idlivraison,
      l.destination,
      l.poids,
      l.priorite,
      l.typeVehicule,
      l.statut,
      l.dateCreation,
      l.dateHeureLivraison,
      l.idAdmin,
      l.idLivreur,
      l.score,
      l.scoreFinal,
      l.distanceEstimee,
      l.dureeEstimee,
      l.coutRetard,
      l.datePrevueLivraison,
      l.nomLivraison,
      l.description,
      l.idNoeudDestination,
      l.idItineraire,

      z.nomZone AS nomZoneDestination,
      z.latitude AS latitudeDestination,
      z.longitude AS longitudeDestination,

      COALESCE(
        GROUP_CONCAT(
          CONCAT(p.nom, ' x', ll.quantite)
          SEPARATOR ', '
        ),
        ''
      ) AS produits,

      COALESCE(SUM(ll.quantite), 0) AS quantite,

      COALESCE(CONCAT(u.nom, ' ', u.prenom), '') AS nomLivreur

    FROM livraison l

    LEFT JOIN zone z
      ON z.idZone = l.idNoeudDestination

    LEFT JOIN ligne_livraison ll
      ON l.idlivraison = ll.idLivraison

    LEFT JOIN produit p
      ON ll.idProduit = p.idProduit

    LEFT JOIN utilisateur u
      ON l.idLivreur = u.idutilisateur

    WHERE l.idLivreur = ?
    AND l.statut IN ('en_attente', 'en_cours')

    GROUP BY
      l.idlivraison,
      l.destination,
      l.poids,
      l.priorite,
      l.typeVehicule,
      l.statut,
      l.dateCreation,
      l.dateHeureLivraison,
      l.idAdmin,
      l.idLivreur,
      l.score,
      l.scoreFinal,
      l.distanceEstimee,
      l.dureeEstimee,
      l.coutRetard,
      l.datePrevueLivraison,
      l.nomLivraison,
      l.description,
      l.idNoeudDestination,
      l.idItineraire,
      z.nomZone,
      z.latitude,
      z.longitude,
      u.nom,
      u.prenom

    ORDER BY l.datePrevueLivraison ASC, l.priorite DESC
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
  getTodayLivraisons,
  getLivraisonsByDate,
  getHistoriqueLivraisons,
  getStatsLivraisons,
  hasLivraisonsNonTerminees,
  getLivraisonsByLivreur,
  checkLivreurDisponibilite,
  countRemainingLivraisons,
  getHistoriqueByLivreur,
  getActiveLivraisons,
  countActiveLivraisonsByLivreur,
  countEnCoursLivraisonsByLivreur,
  getLivraisonsTrajectoireByLivreur
};
