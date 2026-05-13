const zoneModel = require("../models/zone.model");

// =======================
// GET ALL ZONES
// GET /api/zones
// =======================
const getAllZones = (req, res, next) => {
  zoneModel.getAllZones((err, zones) => {
    if (err) return next(err);

    return res.json({
      message: "Liste des zones",
      count: zones.length,
      data: zones,
    });
  });
};

// =======================
// CREATE ZONE
// POST /api/zones
// =======================
const createZone = (req, res, next) => {
  const { nomZone, description, latitude, longitude } = req.body;

  if (!nomZone || !String(nomZone).trim()) {
    return res.status(400).json({
      message: "Le nom de la zone est obligatoire.",
    });
  }

  const data = {
    nomZone: String(nomZone).trim(),
    description: description || null,
    latitude: latitude || null,
    longitude: longitude || null,
    active: 1,
  };

  zoneModel.createZone(data, (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          message: "Cette zone existe déjà.",
        });
      }

      return next(err);
    }

    return res.status(201).json({
      message: "Zone créée avec succès.",
      data: {
        idZone: result.insertId,
        ...data,
      },
    });
  });
};

module.exports = {
  getAllZones,
  createZone,
};