const express = require("express");
const router = express.Router();

const controller = require("../controllers/user.controller");
const { verifyToken, checkRole } = require("../middlewares/auth.middleware");

/**
 * Maka livreurs rehetra
 * GET /api/users/livreurs
 */
router.get(
  "/livreurs",
  verifyToken,
  checkRole("admin"),
  controller.getLivreurs
);

/**
 * Maka livreurs disponibles ihany
 * GET /api/users/livreurs/disponibles
 */
router.get(
  "/livreurs/disponibles",
  verifyToken,
  checkRole("admin"),
  controller.getLivreursDisponibles
);

console.log("Route user chargée");

module.exports = router;