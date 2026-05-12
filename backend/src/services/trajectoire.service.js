const Graph = require("../utils/graph");
const { calculateRouteBetweenZones } = require("./dijkstra.service");

const zoneModel = require("../models/zone.model");
const liaisonZoneModel = require("../models/liaisonZone.model");
const livraisonModel = require("../models/livraison.model");

const {
  normalizePriorite,
  calculatePriorityScore,
} = require("./priority.service");

const routeService = require("./route.service");

const isDevelopment = () => process.env.NODE_ENV !== "production";

const devLog = (tag, message, data) => {
  if (!isDevelopment()) return;

  if (data !== undefined) {
    console.log(`${tag} ${message}`, data);
  } else {
    console.log(`${tag} ${message}`);
  }
};

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isNaN(n) ? fallback : n;
}

function buildGraphFromLiaisons(liaisons = []) {
  const graph = new Graph();

  liaisons.forEach((liaison) => {
    graph.addEdge(
      liaison.nomZoneDepart,
      liaison.nomZoneArrivee,
      liaison.distanceKm,
      {
        idLiaisonZone: liaison.idLiaisonZone,
        dureeEstimeeMinutes: liaison.dureeEstimeeMinutes,
        typeRoute: liaison.typeRoute,
      }
    );
  });

  return graph;
}

function calculerScoreTrajectoire(livraison, distanceKm) {
  const priorite = normalizePriorite(livraison.priorite);

  const scorePriorite =
    livraison.score ||
    calculatePriorityScore(priorite, livraison.datePrevueLivraison);

  const distance = distanceKm === null ? null : toNumber(distanceKm, 0);
  const penaliteDistance = distance === null ? 0 : Math.round(distance * 10);

  return {
    scorePriorite,
    distanceKm: distance,
    penaliteDistance,
    scoreFinal: scorePriorite - penaliteDistance,
  };
}

function buildOpenStreetMapUrl(livraison) {
  if (!livraison) return "";

  if (livraison.latitudeDestination && livraison.longitudeDestination) {
    return routeService.buildOpenStreetMapDirectionsUrl(
      livraison.latitudeDestination,
      livraison.longitudeDestination
    );
  }

  return routeService.buildOpenStreetMapUrl(livraison.destination);
}

function choisirMeilleureLivraison(candidats, zoneCourante, graph) {
  let meilleure = null;

  candidats.forEach((livraison) => {
    const zoneDestination = livraison.nomZoneDestination;

    if (!zoneDestination) {
      return;
    }

    const route = calculateRouteBetweenZones(
      graph,
      zoneCourante,
      zoneDestination
    );

    const score = calculerScoreTrajectoire(
      livraison,
      route.found ? route.distanceKm : null
    );

    const candidate = {
      ...livraison,
      chemin: route.chemin || [],
      cheminTexte: route.chemin?.length ? route.chemin.join(" → ") : "",
      distanceTrajectoireKm: route.found ? route.distanceKm : null,
      routeFound: route.found,
      routeMessage: route.message,
      scorePriorite: score.scorePriorite,
      penaliteDistance: score.penaliteDistance,
      scoreFinalTrajectoire: score.scoreFinal,
      routeUrl: buildOpenStreetMapUrl(livraison),
    };

    if (!meilleure) {
      meilleure = candidate;
      return;
    }

    if (candidate.scoreFinalTrajectoire > meilleure.scoreFinalTrajectoire) {
      meilleure = candidate;
      return;
    }

    if (
      candidate.scoreFinalTrajectoire === meilleure.scoreFinalTrajectoire &&
      toNumber(candidate.distanceTrajectoireKm, 999999) <
        toNumber(meilleure.distanceTrajectoireKm, 999999)
    ) {
      meilleure = candidate;
    }
  });

  return meilleure;
}

function organiserTrajectoire({ livraisons, graph, zoneDepart }) {
  const livraisonsAvecZone = [];
  const livraisonsSansZone = [];

  livraisons.forEach((livraison) => {
    if (livraison.idNoeudDestination && livraison.nomZoneDestination) {
      livraisonsAvecZone.push(livraison);
    } else {
      livraisonsSansZone.push({
        ...livraison,
        ordreTrajectoire: null,
        routeFound: false,
        routeMessage:
          "Livraison sans zone destination. Elle reste en fallback priorité/date.",
        routeUrl: buildOpenStreetMapUrl(livraison),
      });
    }
  });

  const resultat = [];
  let zoneCourante = zoneDepart;
  let candidats = [...livraisonsAvecZone];
  let ordre = 1;

  while (candidats.length > 0) {
    const meilleure = choisirMeilleureLivraison(candidats, zoneCourante, graph);

    if (!meilleure) break;

    resultat.push({
      ...meilleure,
      ordreTrajectoire: ordre,
      zoneDepartTrajectoire: zoneCourante,
      zoneArriveeTrajectoire: meilleure.nomZoneDestination,
    });

    zoneCourante = meilleure.nomZoneDestination;
    candidats = candidats.filter(
      (item) => String(item.idlivraison) !== String(meilleure.idlivraison)
    );
    ordre++;
  }

  const fallback = [...candidats, ...livraisonsSansZone].sort((a, b) => {
    const scoreA =
      a.score ||
      calculatePriorityScore(
        normalizePriorite(a.priorite),
        a.datePrevueLivraison
      );
    const scoreB =
      b.score ||
      calculatePriorityScore(
        normalizePriorite(b.priorite),
        b.datePrevueLivraison
      );

    return scoreB - scoreA;
  });

  fallback.forEach((livraison) => {
    resultat.push({
      ...livraison,
      ordreTrajectoire: ordre,
      scorePriorite:
        livraison.score ||
        calculatePriorityScore(
          normalizePriorite(livraison.priorite),
          livraison.datePrevueLivraison
        ),
      scoreFinalTrajectoire: livraison.score || 0,
      distanceTrajectoireKm: null,
      penaliteDistance: 0,
      chemin: [],
      cheminTexte: "",
      routeFound: false,
      routeMessage:
        livraison.routeMessage ||
        "Fallback: graphe indisponible ou zone destination manquante.",
      routeUrl: buildOpenStreetMapUrl(livraison),
    });

    ordre++;
  });

  return resultat;
}

function getTrajectoireLivreur(options, callback) {
  const idLivreur = options?.idLivreur;
  const idZoneDepart = options?.idZoneDepart || null;
  const nomZoneDepart = options?.nomZoneDepart || null;

  if (!idLivreur) {
    return callback(new Error("ID livreur requis pour la trajectoire."));
  }

  zoneModel.getAllZones((errZones, zones) => {
    if (errZones) return callback(errZones);

    liaisonZoneModel.getAllLiaisons((errLiaisons, liaisons) => {
      if (errLiaisons) return callback(errLiaisons);

      livraisonModel.getLivraisonsTrajectoireByLivreur(
        idLivreur,
        (errLivraisons, livraisons) => {
          if (errLivraisons) return callback(errLivraisons);

          const graph = buildGraphFromLiaisons(liaisons);

          let zoneDepart = null;

          if (idZoneDepart) {
            const zone = zones.find(
              (z) => String(z.idZone) === String(idZoneDepart)
            );
            zoneDepart = zone?.nomZone || null;
          }

          if (!zoneDepart && nomZoneDepart) {
            const zone = zones.find(
              (z) =>
                String(z.nomZone).toLowerCase() ===
                String(nomZoneDepart).toLowerCase()
            );
            zoneDepart = zone?.nomZone || null;
          }

          if (!zoneDepart) {
            const analakely = zones.find(
              (z) => String(z.nomZone).toLowerCase() === "analakely"
            );
            zoneDepart = analakely?.nomZone || zones[0]?.nomZone || null;
          }

          if (!zoneDepart) {
            return callback(null, {
              zoneDepart: null,
              count: livraisons.length,
              data: livraisons.map((livraison, index) => ({
                ...livraison,
                ordreTrajectoire: index + 1,
                routeFound: false,
                routeMessage: "Aucune zone de départ disponible.",
                routeUrl: buildOpenStreetMapUrl(livraison),
              })),
            });
          }

          const data = organiserTrajectoire({
            livraisons,
            graph,
            zoneDepart,
          });

          devLog("[DIJKSTRA]", "trajectoire livreur calculée", {
            idLivreur,
            zoneDepart,
            total: data.length,
          });

          return callback(null, {
            zoneDepart,
            count: data.length,
            data,
          });
        }
      );
    });
  });
}

module.exports = {
  getTrajectoireLivreur,
  buildGraphFromLiaisons,
  organiserTrajectoire,
};