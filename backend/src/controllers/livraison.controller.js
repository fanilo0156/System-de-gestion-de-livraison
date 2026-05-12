const db = require("../config/db");

const livraisonModel = require("../models/livraison.model");
const livraisonService = require("../services/livraison.service");
const trajectoireService = require("../services/trajectoire.service");
const routeService = require("../services/route.service");

// =======================
// GET USER ID
// =======================
const getUserId = (user) => {
  return (
    user?.idutilisateur ||
    user?.idUtilisateur ||
    user?.id_user ||
    user?.id ||
    user?.userId ||
    user?.idLivreur
  );
};

// =======================
// FORMAT DATE
// =======================
const formatDate = (date) => {
  if (!date) return null;

  const d = new Date(date);

  if (Number.isNaN(d.getTime())) {
    return null;
  }

  return d.toLocaleDateString("fr-CA");
};

// =======================
// ENRICHIR LIVRAISON AVEC INFOS ITINÉRAIRE
// =======================
// routeUrl: OpenStreetMap search avec destination
// routeDirectionsUrl: OpenStreetMap directions si coordonnées existent
const enrichLivraisonAvecItineraire = (livraison) => {
  if (!livraison) return livraison;

  const latitudeDestination =
    livraison.latitudeDestination ??
    livraison.latitude_destination ??
    livraison.latDestination ??
    livraison.lat_destination ??
    null;

  const longitudeDestination =
    livraison.longitudeDestination ??
    livraison.longitude_destination ??
    livraison.lngDestination ??
    livraison.lng_destination ??
    null;

  const hasCoordinates =
    latitudeDestination !== null &&
    latitudeDestination !== undefined &&
    latitudeDestination !== "" &&
    longitudeDestination !== null &&
    longitudeDestination !== undefined &&
    longitudeDestination !== "";

  const routeUrl = livraison.destination
    ? routeService.buildOpenStreetMapUrl(livraison.destination)
    : "";

  const routeDirectionsUrl = hasCoordinates
    ? routeService.buildOpenStreetMapDirectionsUrl(
        latitudeDestination,
        longitudeDestination
      )
    : "";

  return {
    ...livraison,
    routeUrl,
    routeDirectionsUrl,
    latitudeDestination,
    longitudeDestination,
  };
};

const enrichListeLivraisonsAvecItineraire = (livraisons) => {
  return (livraisons || []).map(enrichLivraisonAvecItineraire);
};

// =======================
// CREATE LIVRAISON (ADMIN + PRODUITS)
// =======================
const createLivraison = (req, res, next) => {
  try {
    const user = req.user;

    if (user.role !== "admin") {
      return res.status(403).json({
        message: "Admin seulement",
      });
    }

    const {
      nomLivraison,
      destination,
      poids,
      priorite,
      datePrevueLivraison,
      description,
      produits,
      idNoeudDestination,
      idItineraire,
    } = req.body;

    if (!nomLivraison || !destination || !datePrevueLivraison) {
      return res.status(400).json({
        message: "nomLivraison, destination et date obligatoires",
      });
    }

    if (!Array.isArray(produits) || produits.length === 0) {
      return res.status(400).json({
        message: "Au moins un produit requis",
      });
    }

    for (const p of produits) {
      if (!p.idProduit || !p.quantite) {
        return res.status(400).json({
          message: "Produit invalide (idProduit + quantite requis)",
        });
      }

      if (Number(p.quantite) <= 0) {
        return res.status(400).json({
          message: "Quantité doit être > 0",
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
      idNoeudDestination: idNoeudDestination || null,
      idItineraire: idItineraire || null,
      idAdmin: getUserId(user),
    };

    livraisonService.createLivraison(data, (err, result) => {
      if (err) {
        console.error("CREATE ERROR:", err);
        return res.status(err.statusCode || 500).json({
          message: err.message || "Erreur création livraison",
        });
      }

      return res.status(201).json({
        message: "Livraison + produits créés avec succès",
        idLivraison: result.insertId,
        idNoeudDestination: data.idNoeudDestination,
        routeUrl: routeService.buildOpenStreetMapUrl(destination),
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

  if (user.role === "admin") {
    return livraisonModel.getAllLivraisons((err, results) => {
      if (err) return next(err);

      const data = results.map((l) =>
        enrichLivraisonAvecItineraire({
          ...l,
          datePrevueLivraison: formatDate(l.datePrevueLivraison),
        })
      );

      return res.json(data);
    });
  }

  if (user.role === "livreur") {
    const idLivreurConnecte = getUserId(user);

    if (!idLivreurConnecte) {
      return res.status(401).json({
        message: "ID livreur introuvable dans le token.",
      });
    }

    return livraisonModel.getLivraisonsByLivreur(
      idLivreurConnecte,
      (err, results) => {
        if (err) return next(err);

        const data = results.map((l) =>
          enrichLivraisonAvecItineraire({
            ...l,
            datePrevueLivraison: formatDate(l.datePrevueLivraison),
          })
        );

        return res.json(data);
      }
    );
  }

  return res.status(403).json({
    message: "Permission refusée",
  });
};

// =======================
// GET BY ID
// =======================
const getLivraisonById = (req, res, next) => {
  const id = req.params.id;
  const user = req.user;
  const idUserConnecte = getUserId(user);

  livraisonModel.getLivraisonById(id, (err, results) => {
    if (err) return next(err);

    if (!results.length) {
      return res.status(404).json({
        message: "Livraison non trouvée",
      });
    }

    const livraison = results[0];

    if (
      user.role === "livreur" &&
      String(livraison.idLivreur) !== String(idUserConnecte)
    ) {
      return res.status(403).json({
        message: "Tsy anao ity livraison ity",
      });
    }

    return res.json(
      enrichLivraisonAvecItineraire({
        ...livraison,
        datePrevueLivraison: formatDate(livraison.datePrevueLivraison),
      })
    );
  });
};

// =======================
// UPDATE LIVRAISON
// =======================
const updateLivraison = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin seulement",
    });
  }

  const id = req.params.id;

  livraisonModel.updateLivraison(id, req.body, (err, result) => {
    if (err) return next(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Livraison non trouvée",
      });
    }

    return res.json({
      message: "Livraison modifiée",
    });
  });
};

// =======================
// DELETE LIVRAISON
// =======================
const deleteLivraison = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin seulement",
    });
  }

  const id = req.params.id;

  livraisonModel.deleteLivraison(id, (err, result) => {
    if (err) return next(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Livraison non trouvée",
      });
    }

    return res.json({
      message: "Livraison supprimée",
    });
  });
};

// =======================
// UPDATE STATUT (SECURISÉ)
// =======================
const updateStatut = (req, res, next) => {
  const id = req.params.id;
  const { statut } = req.body;
  const user = req.user;
  const idUserConnecte = getUserId(user);

  const statutsValides = ["en_attente", "en_cours", "livre"];

  if (!statutsValides.includes(statut)) {
    return res.status(400).json({
      message: "Statut invalide",
    });
  }

  livraisonModel.getLivraisonById(id, (err, results) => {
    if (err) return next(err);

    if (!results.length) {
      return res.status(404).json({
        message: "Livraison non trouvée",
      });
    }

    const livraison = results[0];

    if (!livraison.idLivreur || livraison.idLivreur === 0) {
      return res.status(400).json({
        message: "Livraison tsy mbola assignée",
      });
    }

    if (
      user.role === "livreur" &&
      String(livraison.idLivreur) !== String(idUserConnecte)
    ) {
      return res.status(403).json({
        message: "Tsy anao ity livraison ity",
      });
    }

    if (statut === "livre" && livraison.statut === "en_attente") {
      return res.status(400).json({
        message: "Mila en_cours aloha",
      });
    }

    livraisonService.updateStatut(id, statut, (errUpdate, data) => {
      if (errUpdate) {
        return res.status(errUpdate.statusCode || 500).json({
          message: errUpdate.message || "Erreur mise à jour statut",
        });
      }

      return res.json({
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
  const idLivreurConnecte = getUserId(user);

  const latLivreur = req.query.lat;
  const lngLivreur = req.query.lng;

  const options = {};

  if (latLivreur && lngLivreur) {
    options.lat = latLivreur;
    options.lng = lngLivreur;
  }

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

    return res.json({
      message:
        user.role === "livreur"
          ? "Prochaine livraison du livreur"
          : "Prochaine livraison globale",
      data: enrichLivraisonAvecItineraire(data[0]),
    });
  });
};

// =======================
// TODAY
// =======================
const getTodayLivraisons = (req, res, next) => {
  livraisonService.getTodayLivraisons((err, data) => {
    if (err) return next(err);

    const formatted = data.map((l) =>
      enrichLivraisonAvecItineraire({
        ...l,
        datePrevueLivraison: formatDate(l.datePrevueLivraison),
      })
    );

    return res.json({
      message: "Livraisons du jour",
      count: formatted.length,
      data: formatted,
    });
  });
};

// =======================
// BY DATE
// =======================
const getLivraisonsByDate = (req, res, next) => {
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({
      message: "Date requise",
    });
  }

  livraisonService.getLivraisonsByDate(date, (err, data) => {
    if (err) return next(err);

    const formatted = data.map((l) =>
      enrichLivraisonAvecItineraire({
        ...l,
        datePrevueLivraison: formatDate(l.datePrevueLivraison),
      })
    );

    return res.json({
      message: `Livraisons pour ${date}`,
      count: formatted.length,
      data: formatted,
    });
  });
};

// =======================
// HISTORIQUE
// =======================
const getHistoriqueLivraisons = (req, res, next) => {
  const user = req.user;
  const idLivreurConnecte = getUserId(user);

  if (user.role === "admin") {
    return livraisonService.getHistoriqueLivraisons((err, data) => {
      if (err) return next(err);

      const enrichedData = enrichListeLivraisonsAvecItineraire(data);

      return res.json({
        message: "Historique (admin)",
        count: enrichedData.length,
        data: enrichedData,
      });
    });
  }

  if (user.role === "livreur") {
    if (!idLivreurConnecte) {
      return res.status(401).json({
        message: "ID livreur introuvable dans le token.",
      });
    }

    return livraisonService.getHistoriqueByLivreur(
      idLivreurConnecte,
      (err, data) => {
        if (err) return next(err);

        const enrichedData = enrichListeLivraisonsAvecItineraire(data);

        return res.json({
          message: "Historique (livreur)",
          count: enrichedData.length,
          data: enrichedData,
        });
      }
    );
  }

  return res.status(403).json({
    message: "Permission refusée",
  });
};

// =======================
// STATS
// =======================
const getStatsLivraisons = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin seulement",
    });
  }

  livraisonService.getStatsLivraisons((err, data) => {
    if (err) return next(err);

    return res.json({
      message: "Statistiques",
      data,
    });
  });
};

// =======================
// ASSIGN LIVREUR (ADMIN)
// =======================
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

      return res.json({
        message: "Livreur assigné avec succès",
        capacite: data?.capacite,
      });
    });
  });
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

  const idLivreurConnecte = getUserId(user);

  const handleResults = (err, results) => {
    if (err) return next(err);

    const data = livraisonService.searchLivraisonsByTrie(results, keyword);

    const enrichedData = data.map((l) =>
      enrichLivraisonAvecItineraire({
        ...l,
        datePrevueLivraison: formatDate(l.datePrevueLivraison),
      })
    );

    return res.json({
      message: "Recherche livraisons",
      keyword,
      count: enrichedData.length,
      data: enrichedData,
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

// =======================
// TRAJECTOIRE LIVREUR AVEC DIJKSTRA
// GET /api/livraisons/livreur/trajectoire
// =======================
const getTrajectoireLivreur = (req, res, next) => {
  const user = req.user;

  if (user.role !== "livreur") {
    return res.status(403).json({
      message: "Livreur seulement",
    });
  }

  const idLivreurConnecte = getUserId(user);

  if (!idLivreurConnecte) {
    return res.status(401).json({
      message: "ID livreur introuvable dans le token.",
    });
  }

  const options = {
    idLivreur: idLivreurConnecte,
    idZoneDepart: req.query.idZoneDepart || null,
    nomZoneDepart: req.query.zoneDepart || null,
  };

  trajectoireService.getTrajectoireLivreur(options, (err, result) => {
    if (err) return next(err);

    const data = (result.data || []).map((livraison) =>
      enrichLivraisonAvecItineraire({
        ...livraison,
        datePrevueLivraison: formatDate(livraison.datePrevueLivraison),
      })
    );

    return res.json({
      message: "Trajectoire conseillée du livreur",
      zoneDepart: result.zoneDepart,
      count: data.length,
      data,
    });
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
  searchLivraisons,
  getTrajectoireLivreur,
};