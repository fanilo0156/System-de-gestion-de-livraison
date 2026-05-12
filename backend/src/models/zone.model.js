const db = require("../config/db");

// =======================
// GET ALL ZONES
// Noeuds du graphe
// =======================
const getAllZones = (callback) => {
  const sql = `
    SELECT
      idZone,
      nomZone,
      description,
      latitude,
      longitude,
      active,
      dateCreation
    FROM zone
    WHERE active = 1
    ORDER BY nomZone ASC
  `;

  db.query(sql, callback);
};

// =======================
// GET ZONE BY ID
// =======================
const getZoneById = (idZone, callback) => {
  const sql = `
    SELECT
      idZone,
      nomZone,
      description,
      latitude,
      longitude,
      active,
      dateCreation
    FROM zone
    WHERE idZone = ?
    LIMIT 1
  `;

  db.query(sql, [idZone], callback);
};

// =======================
// GET ZONE BY NAME
// =======================
const getZoneByName = (nomZone, callback) => {
  const sql = `
    SELECT
      idZone,
      nomZone,
      description,
      latitude,
      longitude,
      active,
      dateCreation
    FROM zone
    WHERE LOWER(nomZone) = LOWER(?)
    LIMIT 1
  `;

  db.query(sql, [nomZone], callback);
};

// =======================
// CREATE ZONE
// =======================
const createZone = (data, callback) => {
  const sql = `
    INSERT INTO zone (
      nomZone,
      description,
      latitude,
      longitude,
      active
    )
    VALUES (?, ?, ?, ?, ?)
  `;

  const values = [
    data.nomZone,
    data.description || null,
    data.latitude || null,
    data.longitude || null,
    data.active !== undefined ? data.active : 1,
  ];

  db.query(sql, values, callback);
};

// =======================
// UPDATE ZONE
// =======================
const updateZone = (idZone, data, callback) => {
  const sql = `
    UPDATE zone
    SET
      nomZone = ?,
      description = ?,
      latitude = ?,
      longitude = ?,
      active = ?
    WHERE idZone = ?
  `;

  const values = [
    data.nomZone,
    data.description || null,
    data.latitude || null,
    data.longitude || null,
    data.active !== undefined ? data.active : 1,
    idZone,
  ];

  db.query(sql, values, callback);
};

// =======================
// DELETE LOGIQUE ZONE
// =======================
const disableZone = (idZone, callback) => {
  const sql = `
    UPDATE zone
    SET active = 0
    WHERE idZone = ?
  `;

  db.query(sql, [idZone], callback);
};

module.exports = {
  getAllZones,
  getZoneById,
  getZoneByName,
  createZone,
  updateZone,
  disableZone,
};