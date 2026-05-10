const livraisonModel = require("../models/livraison.model");
const livraisonService = require("../services/livraison.service");
const userModel = require("../models/utilisateur.model");


// =======================
// CREATE LIVRAISON (ADMIN + PRODUITS)
// =======================
const createLivraison = (req, res, next) => {
  try {
    const user = req.user;

    // 🔐 Admin seulement
    if (user.role !== "admin") {
      return res.status(403).json({
        message: "Admin seulement"
      });
    }

    const {
      nomLivraison,
      destination,
      poids,
      priorite,
      datePrevueLivraison,
      description,
      produits
    } = req.body;

    // VALIDATION CHAMPS
    if (!nomLivraison || !destination || !datePrevueLivraison) {
      return res.status(400).json({
        message: "nomLivraison, destination et date obligatoires"
      });
    }

    //VALIDATION PRODUITS
    if (!Array.isArray(produits) || produits.length === 0) {
      return res.status(400).json({
        message: "Au moins un produit requis"
      });
    }

    for (let p of produits) {
      if (!p.idProduit || !p.quantite) {
        return res.status(400).json({
          message: "Produit invalide (idProduit + quantite requis)"
        });
      }

      if (p.quantite <= 0) {
        return res.status(400).json({
          message: "Quantité doit être > 0"
        });
      }
    }

    const data = {
      nomLivraison,
      destination,
      poids,
      priorite,
      datePrevueLivraison,
      description,
      produits,
      idAdmin: user.id
    };

    //SERVICE
    livraisonService.createLivraison(data, (err, result) => {
      if (err) {
        console.error("CREATE ERROR:", err);
        return res.status(500).json({
          message: "Erreur création livraison"
        });
      }

      res.status(201).json({
        message: "Livraison + produits créés avec succès",
        idLivraison: result.insertId
      });
    });

  } catch (error) {
    next(error);
  }
};


// =======================
// GET ALL
// =======================
const getAllLivraisons = (req, res, next) => {
  const user = req.user;

  //ADMIN
  if (user.role === "admin") {
    return livraisonModel.getAllLivraisons((err, results) => {
      if (err) return next(err);
      res.json(results.map(l => ({
            ...l,
            datePrevueLivraison: formatDate(l.datePrevueLivraison)
          })));
    });
  }


// LIVREUR
if (user.role === "livreur") {
  const idLivreurConnecte =
    user.idutilisateur ||
    user.idUtilisateur ||
    user.id_user ||
    user.id;

  console.log("ID LIVREUR ENVOYÉ AU MODEL:", idLivreurConnecte);
  console.log("USER COMPLET:", user);

  if (!idLivreurConnecte) {
    return res.status(401).json({
      message: "ID livreur introuvable dans le token.",
    });
  }

  return livraisonModel.getLivraisonsByLivreur(
    idLivreurConnecte,
    (err, results) => {
      if (err) return next(err);

      console.log(
        "RESULTATS SQL LIVREUR:",
        results.map((l) => ({
          idlivraison: l.idlivraison,
          idLivreur: l.idLivreur,
          nomLivraison: l.nomLivraison,
        }))
      );

      return res.json(
        results.map((l) => ({
          ...l,
          datePrevueLivraison: formatDate(l.datePrevueLivraison),
        }))
      );
    }
  );
}

  console.log("USER CONNECTÉ:", req.user);
 
};


// =======================
// GET BY ID
// =======================
const getLivraisonById = (req, res, next) => {
  const id = req.params.id;
  const user = req.user;

  livraisonModel.getLivraisonById(id, (err, results) => {
    if (err) return next(err);

    if (!results.length) {
      return res.status(404).json({
        message: "Livraison non trouvée"
      });
    }

    const livraison = results[0];

    // 🔐 SECURITY APRES récupération
    if (user.role === "livreur" && livraison.idLivreur !== user.id) {
      return res.status(403).json({
        message: "Tsy anao ity livraison ity"
      });
    }

    res.json({
  ...livraison,
  datePrevueLivraison: formatDate(livraison.datePrevueLivraison)
});
  });
  console.log("USER CONNECTÉ:", req.user);
};


// =======================
// UPDATE
// =======================
const updateLivraison = (req, res, next) => {
  if (req.user.role !== "admin") {
  return res.status(403).json({
    message: "Admin seulement"
  });
}

  const id = req.params.id;

  livraisonModel.updateLivraison(id, req.body, (err, result) => {
    if (err) return next(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Livraison non trouvée"
      });
    }

    res.json({ message: "Livraison modifiée" });
  });
};


// =======================
// DELETE
// =======================
const deleteLivraison = (req, res, next) => {
  if (req.user.role !== "admin") {
  return res.status(403).json({
    message: "Admin seulement"
  });
}

  const id = req.params.id;

  livraisonModel.deleteLivraison(id, (err, result) => {
    if (err) return next(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Livraison non trouvée"
      });
    }

    res.json({ message: "Livraison supprimée" });
  });
};


// =======================
// UPDATE STATUT (SECURISÉ)
// =======================
const updateStatut = (req, res, next) => {
  const id = req.params.id;
  const { statut } = req.body;
  const user = req.user;

  const statutsValides = ["en_attente", "en_cours", "livre"];

  if (!statutsValides.includes(statut)) {
    return res.status(400).json({
      message: "Statut invalide"
    });
  }

  livraisonModel.getLivraisonById(id, (err, results) => {
    if (err) return next(err);

    if (!results.length) {
      return res.status(404).json({
        message: "Livraison non trouvée"
      });
    }

    const livraison = results[0];

    //  Pas assignée
    if (!livraison.idLivreur || livraison.idLivreur === 0) {
      return res.status(400).json({
        message: "Livraison tsy mbola assignée"
      });
    }

    // Sécurité livreur
    if (user.role === "livreur" && user.id !== livraison.idLivreur) {
      return res.status(403).json({
        message: "Tsy anao ity livraison ity"
      });
    }

    // Flow logique
    if (statut === "livre" && livraison.statut === "en_attente") {
      return res.status(400).json({
        message: "Mila en_cours aloha"
      });
    }

    // SERVICE
    livraisonService.updateStatut(id, statut, (err, data) => {
      if (err) {
        return res.status(err.statusCode || 500).json({
          message: err.message || "Erreur mise à jour statut",
        });
      }

      res.json({
        message: "Statut mis à jour",
        capacite: data?.capacite,
      });
    });
  });
};



// =======================
// NEXT LIVRAISON
// Admin  : prochaine livraison globale
// Livreur: prochaine livraison du livreur connecté
// =======================
const getNextLivraison = (req, res, next) => {
  const user = req.user;

  const idLivreurConnecte =
    user?.idutilisateur ||
    user?.idUtilisateur ||
    user?.id_user ||
    user?.id;

  const options = {};

  if (user.role === "livreur") {
    if (!idLivreurConnecte) {
      return res.status(401).json({
        message: "ID livreur introuvable dans le token.",
      });
    }

    options.idLivreur = idLivreurConnecte;
  }

  livraisonService.getNextLivraison(options, (err, data) => {
    if (err) return next(err);

    if (!data || data.length === 0) {
      return res.status(404).json({
        message:
          user.role === "livreur"
            ? "Aucune livraison prioritaire pour ce livreur"
            : "Aucune livraison disponible",
      });
    }

    res.json({
      message:
        user.role === "livreur"
          ? "Prochaine livraison du livreur"
          : "Prochaine livraison globale",
      data: data[0],
    });
  });
};


// TODAY

const getTodayLivraisons = (req, res, next) => {
  livraisonService.getTodayLivraisons((err, data) => {
    if (err) return next(err);

    const formatted = data.map(l => ({
      ...l,
      datePrevueLivraison: formatDate(l.datePrevueLivraison)
    }));

    res.json({
      message: "Livraisons du jour",
      count: formatted.length,
      data: formatted
    });
  });
  console.log("USER CONNECTÉ:", req.user);
};



// BY DATE

const getLivraisonsByDate = (req, res, next) => {
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({
      message: "Date requise"
    });
  }

  livraisonService.getLivraisonsByDate(date, (err, data) => {
    if (err) return next(err);

    res.json({
      message: `Livraisons pour ${date}`,
      count: data.length,
      data
    });
  });
  console.log("USER CONNECTÉ:", req.user);
};



// HISTORIQUE

const getHistoriqueLivraisons = (req, res, next) => {
  const user = req.user;

  if (user.role === "admin") {
    return livraisonService.getHistoriqueLivraisons((err, data) => {
      if (err) return next(err);

      res.json({
        message: "Historique (admin)",
        count: data.length,
        data
      });
    });
  }

  //  LIVREUR → azy ihany
  if (user.role === "livreur") {
    return livraisonService.getHistoriqueByLivreur(
      user.id,
      (err, data) => {
        if (err) return next(err);

        res.json({
          message: "Historique (livreur)",
          count: data.length,
          data
        });
      }
    );
  }

  // AUTRE
  return res.status(403).json({
    message: "Permission refusée"
  });
  console.log("USER CONNECTÉ:", req.user);
};



// STATS

const getStatsLivraisons = (req, res, next) => {
  if (req.user.role !== "admin") {
  return res.status(403).json({
    message: "Admin seulement"
  });
}

  livraisonService.getStatsLivraisons((err, data) => {
    if (err) return next(err);

    res.json({
      message: "Statistiques",
      data
    });
  });
};



// ASSIGN LIVREUR (ADMIN)

// Vérifier livreur existe (pas dispo)
const db = require("../config/db");

const assignLivreur = (req, res, next) => {
  const idLivraison = req.params.id;
  const { idLivreur } = req.body;
  const user = req.user;

  if (user.role !== "admin") {
    return res.status(403).json({
      message: "Admin seulement",
    });
  }

  if (!idLivreur) {
    return res.status(400).json({
      message: "idLivreur requis",
    });
  }

  const sql = `
    SELECT * FROM utilisateur
    WHERE idutilisateur = ? AND role = 'livreur'
  `;

  db.query(sql, [idLivreur], (err, result) => {
    if (err) return next(err);

    if (result.length === 0) {
      return res.status(404).json({
        message: "Livreur non trouvé",
      });
    }

    livraisonService.assignLivreur(idLivraison, idLivreur, (errAssign, data) => {
      if (errAssign) {
        return res.status(errAssign.statusCode || 500).json({
          message: errAssign.message || "Erreur assignation livreur",
        });
      }

      res.json({
        message: "Livreur assigné avec succès",
        capacite: data?.capacite,
      });
    });
  });
};

const formatDate = (date) => {
  if (!date) return null;

  const d = new Date(date);

  return d.toLocaleDateString("fr-CA"); 
  // format: YYYY-MM-DD ✔
};

// =======================
// SEARCH LIVRAISONS AVEC TRIE
// =======================
const searchLivraisons = (req, res, next) => {
  const user = req.user;
  const keyword = String(req.query.keyword || "").trim();

  if (!keyword) {
    return res.status(400).json({
      message: "Paramètre keyword requis",
    });
  }

  const idLivreurConnecte =
    user.idutilisateur || user.idUtilisateur || user.id_user || user.id;

  const handleResults = (err, results) => {
    if (err) return next(err);

    const data = livraisonService.searchLivraisonsByTrie(results, keyword);

    return res.json({
      message: "Recherche livraisons",
      keyword,
      count: data.length,
      data: data.map((l) => ({
        ...l,
        datePrevueLivraison: formatDate(l.datePrevueLivraison),
      })),
    });
  };

  if (user.role === "admin") {
    return livraisonModel.getAllLivraisons(handleResults);
  }

  if (user.role === "livreur") {
    if (!idLivreurConnecte) {
      return res.status(401).json({
        message: "ID livreur introuvable dans le token.",
      });
    }

    return livraisonModel.getLivraisonsByLivreur(
      idLivreurConnecte,
      handleResults
    );
  }

  return res.status(403).json({
    message: "Permission refusée",
  });
};

module.exports = {
  createLivraison,
  getAllLivraisons,
  getLivraisonById,
  updateLivraison,
  deleteLivraison,
  updateStatut,
  getNextLivraison,
  getTodayLivraisons,
  getLivraisonsByDate,
  getHistoriqueLivraisons,
  getStatsLivraisons,
  assignLivreur,
  formatDate,
  searchLivraisons
};