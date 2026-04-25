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
    INSERT INTO utilisateur (nom, prenom, email, motDePasse, role, disponible)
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
      data.role === "livreur" ? 1 : 1 // default disponible
    ],
    (err, result) => {
      if (err) return callback(err, null);
      callback(null, result);
    }
  );
};


// =======================
// GET LIVREURS DISPONIBLES
// =======================
const getLivreursDisponibles = (callback) => {
  const sql = `
    SELECT * FROM utilisateur 
    WHERE role = 'livreur' AND disponible = 1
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
  getLivreursDisponibles,
  setDisponible,
};