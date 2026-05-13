// =======================
// GEO SERVICE
// Objectif:
// - Calculer distance Haversine entre deux points GPS
// - Trouver la zone la plus proche d'une position livreur
// =======================

function toNumber(value) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
}

function isValidCoordinate(lat, lng) {
  const latitude = toNumber(lat);
  const longitude = toNumber(lng);

  return (
    latitude !== null &&
    longitude !== null &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

function toRadians(degree) {
  return (degree * Math.PI) / 180;
}

/**
 * Distance Haversine en kilomètres
 */
function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const latitude1 = toNumber(lat1);
  const longitude1 = toNumber(lng1);
  const latitude2 = toNumber(lat2);
  const longitude2 = toNumber(lng2);

  if (!isValidCoordinate(latitude1, longitude1)) return null;
  if (!isValidCoordinate(latitude2, longitude2)) return null;

  const earthRadiusKm = 6371;

  const dLat = toRadians(latitude2 - latitude1);
  const dLng = toRadians(longitude2 - longitude1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(latitude1)) *
      Math.cos(toRadians(latitude2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Number((earthRadiusKm * c).toFixed(2));
}

/**
 * Trouve la zone la plus proche de la position GPS du livreur.
 */
function findNearestZone(lat, lng, zones = []) {
  if (!isValidCoordinate(lat, lng)) {
    return {
      found: false,
      zone: null,
      distanceKm: null,
      message: "Coordonnées livreur invalides.",
    };
  }

  const zonesAvecCoordonnees = zones.filter((zone) =>
    isValidCoordinate(zone.latitude, zone.longitude)
  );

  if (zonesAvecCoordonnees.length === 0) {
    return {
      found: false,
      zone: null,
      distanceKm: null,
      message: "Aucune zone avec coordonnées disponible.",
    };
  }

  let nearest = null;

  zonesAvecCoordonnees.forEach((zone) => {
    const distanceKm = calculateDistanceKm(
      lat,
      lng,
      zone.latitude,
      zone.longitude
    );

    if (distanceKm === null) return;

    if (!nearest || distanceKm < nearest.distanceKm) {
      nearest = {
        zone,
        distanceKm,
      };
    }
  });

  if (!nearest) {
    return {
      found: false,
      zone: null,
      distanceKm: null,
      message: "Impossible de déterminer la zone la plus proche.",
    };
  }

  return {
    found: true,
    zone: nearest.zone,
    distanceKm: nearest.distanceKm,
    message: "Zone la plus proche détectée.",
  };
}

module.exports = {
  isValidCoordinate,
  calculateDistanceKm,
  findNearestZone,
};