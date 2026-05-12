const express = require("express");
const router = express.Router();

const controller = require("../controllers/livraison.controller");
const validationMiddleware = require("../middlewares/validation.middleware");

const {
  verifyToken,
  checkRole,
} = require("../middlewares/auth.middleware");

// =======================
// ROUTES PROTEGEES
// =======================

// STATS
router.get(
  "/livraisons/stats",
  verifyToken,
  checkRole("admin"),
  controller.getStatsLivraisons
);

// CREATE
router.post(
  "/livraisons",
  verifyToken,
  checkRole("admin"),
  validationMiddleware,
  controller.createLivraison
);

router.get(
  "/livraisons",
  verifyToken,
  controller.getAllLivraisons
);

// HISTORIQUE
router.get(
  "/livraisons/historique",
  verifyToken,
  controller.getHistoriqueLivraisons
);

// NEXT
router.get(
  "/livraisons/next",
  verifyToken,
  controller.getNextLivraison
);

// UPDATE STATUT
router.put(
  "/livraisons/:id/statut",
  verifyToken,
  controller.updateStatut
);

// TODAY
router.get(
  "/livraisons/today",
  verifyToken,
  controller.getTodayLivraisons
);

// BY DATE
router.get(
  "/livraisons/by-date",
  verifyToken,
  controller.getLivraisonsByDate
);

// SEARCH avec trie
router.get(
  "/livraisons/search",
  verifyToken,
  controller.searchLivraisons
);

router.get(
  "/livraisons/livreur/trajectoire",
  verifyToken,
  checkRole("livreur"),
  controller.getTrajectoireLivreur
);

// GET BY ID
router.get(
  "/livraisons/:id",
  verifyToken,
   checkRole("admin"),
  controller.getLivraisonById
);

// UPDATE (ADMIN)
router.put(
  "/livraisons/:id",
  verifyToken,
  checkRole("admin"),
  validationMiddleware,
  controller.updateLivraison
);

// DELETE (ADMIN)
router.delete(
  "/livraisons/:id",
  verifyToken,
  checkRole("admin"),
  controller.deleteLivraison
);

// ASSIGN (ADMIN)
router.put(
  "/livraisons/:id/assign",
  verifyToken,
  checkRole("admin"),
  controller.assignLivreur
);

module.exports = router;