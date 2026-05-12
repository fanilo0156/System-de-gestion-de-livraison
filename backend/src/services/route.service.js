// =======================
// SERVICE ITINÉRAIRE / ROUTE
// =======================
// MVP:
// - Tsy miantso API externe aloha
// - Mamorona lien OpenStreetMap
// - Calcul distance haversine raha misy coordonnées
// - Calcul pénalité distance
// - Calcul score final route
//
// Extension future:
// - OSRM
// - OpenRouteService
// - GraphHopper
// - Dijkstra interne avec graphe

const DEFAULT_DISTANCE_PENALTY_FACTOR = 10;
const DEFAULT_AVERAGE_SPEED_KMH = 20;

const normalizeDestination = (destination) => {
  return String(destination || "").trim();
};

const encodeQuery = (value) => {
  return encodeURIComponent(String(value || "").trim());
};

const toNumberOrNull = (value) => {
  if (value === null || value === undefined || value === "") return null;

  const numberValue = Number(value);

  return Number.isNaN(numberValue) ? null : numberValue;
};

// =======================
// OPENSTREETMAP SIMPLE SEARCH URL
// =======================
const buildOpenStreetMapUrl = (destination) => {
  const cleanDestination = normalizeDestination(destination);

  if (!cleanDestination) {
    return "";
  }

  return `https://www.openstreetmap.org/search?query=${encodeQuery(
    cleanDestination
  )}`;
};

// =======================
// OPENSTREETMAP DIRECTIONS URL
// =======================
const buildOpenStreetMapDirectionsUrl = (lat, lng) => {
  const latitude = toNumberOrNull(lat);
  const longitude = toNumberOrNull(lng);

  if (latitude === null || longitude === null) {
    return "";
  }

  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=;${latitude},${longitude}`;
};

// =======================
// DISTANCE HAVERSINE
// =======================
// Calcule distance approximative entre deux points GPS.
// Résultat en kilomètres.
const calculateHaversineDistanceKm = (
  startLat,
  startLng,
  endLat,
  endLng
) => {
  const lat1 = toNumberOrNull(startLat);
  const lng1 = toNumberOrNull(startLng);
  const lat2 = toNumberOrNull(endLat);
  const lng2 = toNumberOrNull(endLng);

  if (lat1 === null || lng1 === null || lat2 === null || lng2 === null) {
    return null;
  }

  const earthRadiusKm = 6371;

  const toRadians = (degrees) => (degrees * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Number((earthRadiusKm * c).toFixed(2));
};

// =======================
// PÉNALITÉ DISTANCE
// =======================
// distanceKm = distance estimée.
// pénalité = distanceKm * 10 par défaut.
const calculateDistancePenalty = (
  distanceKm,
  factor = DEFAULT_DISTANCE_PENALTY_FACTOR
) => {
  const distance = toNumberOrNull(distanceKm);

  if (distance === null || distance <= 0) {
    return 0;
  }

  return Math.round(distance * factor);
};

// =======================
// DURÉE ESTIMÉE SIMPLE MVP
// =======================
const estimateDurationMinutes = (
  distanceKm,
  averageSpeedKmH = DEFAULT_AVERAGE_SPEED_KMH
) => {
  const distance = toNumberOrNull(distanceKm);
  const speed = toNumberOrNull(averageSpeedKmH);

  if (distance === null || distance <= 0) {
    return 0;
  }

  if (speed === null || speed <= 0) {
    return 0;
  }

  return Math.round((distance / speed) * 60);
};

// =======================
// SCORE ROUTE FINAL
// =======================
// scoreFinal = priorityScore - pénalitéDistance
const calculateRouteScore = (priorityScore, distanceKm) => {
  const score = Number(priorityScore) || 0;
  const penalty = calculateDistancePenalty(distanceKm);
  const distance = toNumberOrNull(distanceKm);

  return {
    scorePriorite: score,
    distanceKm: distance || 0,
    distancePenalty: penalty,
    dureeEstimee: estimateDurationMinutes(distance || 0),
    scoreFinal: score - penalty,
  };
};

// =======================
// BUILD ROUTE INFO MVP
// =======================
const buildRouteInfo = ({
  destination,
  latitude,
  longitude,
  priorityScore,
  distanceKm,
}) => {
  const osmUrl =
    latitude !== undefined && longitude !== undefined
      ? buildOpenStreetMapDirectionsUrl(latitude, longitude)
      : buildOpenStreetMapUrl(destination);

  const scoreInfo = calculateRouteScore(priorityScore, distanceKm);

  return {
    destination: normalizeDestination(destination),
    openStreetMapUrl: osmUrl,
    distanceKm: scoreInfo.distanceKm,
    estimatedDurationMinutes: scoreInfo.dureeEstimee,
    distancePenalty: scoreInfo.distancePenalty,
    priorityScore: scoreInfo.scorePriorite,
    routeScore: scoreInfo.scoreFinal,
  };
};

module.exports = {
  buildOpenStreetMapUrl,
  buildOpenStreetMapDirectionsUrl,
  calculateHaversineDistanceKm,
  calculateDistancePenalty,
  calculateRouteScore,
  estimateDurationMinutes,
  buildRouteInfo,
};