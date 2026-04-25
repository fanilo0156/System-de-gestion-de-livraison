const express = require("express");
const router = express.Router();

const controller = require("../controllers/user.controller");
const { verifyToken, checkRole } = require("../middlewares/auth.middleware");

router.get(
  "/livreurs/disponibles",
  verifyToken,
  checkRole("admin"),
  controller.getLivreursDisponibles
);
console.log("Route user chargée");
module.exports = router;