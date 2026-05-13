export function getLivraisonRouteUrl(livraison) {
  if (!livraison) return "";

  if (livraison.routeDirectionsUrl) {
    return livraison.routeDirectionsUrl;
  }

  if (livraison.routeUrl) {
    return livraison.routeUrl;
  }

  if (livraison.destination) {
    return `https://www.openstreetmap.org/search?query=${encodeURIComponent(
      livraison.destination
    )}`;
  }

  return "";
}

export function openLivraisonRoute(livraison, t = {}) {
  const url = getLivraisonRouteUrl(livraison);

  if (!url) {
    alert(
      t.routeUnavailable ||
        t.destinationNotFound ||
        "Aucun itinéraire disponible pour cette livraison."
    );
    return false;
  }

  try {
    window.open(url, "_blank", "noopener,noreferrer");
    return true;
  } catch (error) {
    console.log("OPEN ROUTE ERROR:", error?.message || error);

    alert(t.openRouteError || "Impossible d’ouvrir l’itinéraire.");
    return false;
  }
}
