const express = require("express");
const router = express.Router();

const controller = require("../controllers/produit.controller");
const { verifyToken, checkRole } = require("../middlewares/auth.middleware");

// CREATE PRODUIT (admin)
router.post(
  "/produits",
  verifyToken,
  checkRole("admin"),
  controller.createProduit
);

// GET PRODUITS
router.get(
  "/produits",
  verifyToken,
  checkRole("admin"),
  controller.getProduits
);
module.exports = router;