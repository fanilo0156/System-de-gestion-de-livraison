const db = require("../config/db");

// =======================
// GET ALL LIAISONS
// Arêtes pondérées du graphe
// =======================
const getAllLiaisons = (callback) => {
  const sql = `
    SELECT
      l.idLiaisonZone,
      l.idZoneDepart,
      l.idZoneArrivee,
      l.distanceKm,
      l.dureeEstimeeMinutes,
      l.typeRoute,
      l.active,
      l.dateCreation,

      zd.nomZone AS nomZoneDepart,
      za.nomZone AS nomZoneArrivee,

      zd.latitude AS latitudeDepart,
      zd.longitude AS longitudeDepart,
      za.latitude AS latitudeArrivee,
      za.longitude AS longitudeArrivee

    FROM liaison_zone l

    JOIN zone zd
      ON zd.idZone = l.idZoneDepart

    JOIN zone za
      ON za.idZone = l.idZoneArrivee

    WHERE l.active = 1
    AND zd.active = 1
    AND za.active = 1

    ORDER BY zd.nomZone ASC, za.nomZone ASC
  `;

  db.query(sql, callback);
};

// =======================
// GET LIAISONS BY ZONE
// =======================
const getLiaisonsByZone = (idZone, callback) => {
  const sql = `
    SELECT
      l.idLiaisonZone,
      l.idZoneDepart,
      l.idZoneArrivee,
      l.distanceKm,
      l.dureeEstimeeMinutes,
      l.typeRoute,
      l.active,
      l.dateCreation,

      zd.nomZone AS nomZoneDepart,
      za.nomZone AS nomZoneArrivee

    FROM liaison_zone l

    JOIN zone zd
      ON zd.idZone = l.idZoneDepart

    JOIN zone za
      ON za.idZone = l.idZoneArrivee

    WHERE l.active = 1
    AND (l.idZoneDepart = ? OR l.idZoneArrivee = ?)
  `;

  db.query(sql, [idZone, idZone], callback);
};

// =======================
// CREATE LIAISON
// =======================
const createLiaison = (data, callback) => {
  const sql = `
    INSERT INTO liaison_zone (
      idZoneDepart,
      idZoneArrivee,
      distanceKm,
      dureeEstimeeMinutes,
      typeRoute,
      active
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const values = [
    data.idZoneDepart,
    data.idZoneArrivee,
    data.distanceKm,
    data.dureeEstimeeMinutes || null,
    data.typeRoute || null,
    data.active !== undefined ? data.active : 1,
  ];

  db.query(sql, values, callback);
};

// =======================
// UPDATE LIAISON
// =======================
const updateLiaison = (idLiaisonZone, data, callback) => {
  const sql = `
    UPDATE liaison_zone
    SET
      idZoneDepart = ?,
      idZoneArrivee = ?,
      distanceKm = ?,
      dureeEstimeeMinutes = ?,
      typeRoute = ?,
      active = ?
    WHERE idLiaisonZone = ?
  `;

  const values = [
    data.idZoneDepart,
    data.idZoneArrivee,
    data.distanceKm,
    data.dureeEstimeeMinutes || null,
    data.typeRoute || null,
    data.active !== undefined ? data.active : 1,
    idLiaisonZone,
  ];

  db.query(sql, values, callback);
};

// =======================
// DELETE LOGIQUE LIAISON
// =======================
const disableLiaison = (idLiaisonZone, callback) => {
  const sql = `
    UPDATE liaison_zone
    SET active = 0
    WHERE idLiaisonZone = ?
  `;

  db.query(sql, [idLiaisonZone], callback);
};

module.exports = {
  getAllLiaisons,
  getLiaisonsByZone,
  createLiaison,
  updateLiaison,
  disableLiaison,
};