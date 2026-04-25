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

module.exports = router;