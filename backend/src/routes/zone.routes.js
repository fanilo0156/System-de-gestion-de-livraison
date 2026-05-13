const express = require("express");
const router = express.Router();

const zoneController = require("../controllers/zone.controller");

const {
  verifyToken,
  checkRole,
} = require("../middlewares/auth.middleware");

// GET /api/zones
router.get(
  "/zones",
  verifyToken,
  checkRole("admin"),
  zoneController.getAllZones
);

// POST /api/zones
router.post(
  "/zones",
  verifyToken,
  checkRole("admin"),
  zoneController.createZone
);

module.exports = router;