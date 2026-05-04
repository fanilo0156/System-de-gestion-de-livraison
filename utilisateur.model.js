const db = require("../config/db");

// =======================
// FIND USER BY EMAIL
// =======================
const findUserByEmail = (email, callback) => {
  const sql = "SELECT * FROM utilisateur WHERE email = ?";

  db.query(sql, [email], (err, results) => {
    if (err) return callback(err, null);
    callback(null, results[0]);
  });
};

// =======================
// CREATE USER (REGISTER)
// =======================
const createUser = (data, callback) => {
  const sql = `
    INSERT INTO utilisateur (nom, prenom, email, motdepasse, role, disponible)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      data.nom,
      data.prenom,
      data.email,
      data.motdepasse,
      data.role,
      data.role === "livreur" ? 1 : 1
    ],
    (err, result) => {
      if (err) return callback(err, null);
      callback(null, result);
    }
  );
};

// =======================
// GET TOUS LES LIVREURS
// Pour la page GestionLivreur
// =======================
const getLivreurs = (callback) => {
  const sql = `
    SELECT
      idutilisateur,
      nom,
      prenom,
      email,
      role,
      disponible
    FROM utilisateur
    WHERE role = 'livreur'
    ORDER BY nom ASC, prenom ASC
  `;

  db.query(sql, callback);
};

// =======================
// GET LIVREURS DISPONIBLES
// Pour CreateLivraison
// =======================
const getLivreursDisponibles = (callback) => {
  const sql = `
    SELECT
      idutilisateur,
      nom,
      prenom,
      email,
      role,
      disponible
    FROM utilisateur
    WHERE role = 'livreur'
      AND disponible = 1
    ORDER BY nom ASC, prenom ASC
  `;

  db.query(sql, callback);
};

// =======================
// UPDATE DISPONIBILITE
// =======================
const setDisponible = (idutilisateur, disponible, callback) => {
  const sql = `
    UPDATE utilisateur
    SET disponible = ?
    WHERE idutilisateur = ?
  `;

  db.query(sql, [disponible, idutilisateur], callback);
};

module.exports = {
  findUserByEmail,
  createUser,
  getLivreurs,
  getLivreursDisponibles,
  setDisponible,
};