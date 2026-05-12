// =======================
// ALGORITHME AVANCÉ : DIJKSTRA
// =======================
// Objectif:
// - Trouver le plus court chemin entre deux zones
// - Utiliser un graphe par liste d’adjacence
// - Préparer l’optimisation de trajectoire des livreurs
//
// Entrée:
// - graph: instance de Graph
// - startNode: zone de départ
// - endNode: zone d’arrivée
//
// Sortie:
// {
//   distance: 5.7,
//   path: ["Analakely", "Anosy", "Ivato"],
//   found: true
// }

function normalizeNode(node) {
  return String(node || "").trim();
}

function getSmallestDistanceNode(distances, visited) {
  let smallestNode = null;
  let smallestDistance = Infinity;

  Object.keys(distances).forEach((node) => {
    if (!visited.has(node) && distances[node] < smallestDistance) {
      smallestDistance = distances[node];
      smallestNode = node;
    }
  });

  return smallestNode;
}

function rebuildPath(previousNodes, startNode, endNode) {
  const path = [];
  let currentNode = endNode;

  while (currentNode) {
    path.unshift(currentNode);

    if (currentNode === startNode) {
      break;
    }

    currentNode = previousNodes[currentNode];
  }

  if (path[0] !== startNode) {
    return [];
  }

  return path;
}

function findShortestPath(graph, startNode, endNode) {
  const start = normalizeNode(startNode);
  const end = normalizeNode(endNode);

  if (!graph || typeof graph.getNodes !== "function") {
    throw new Error("Graphe invalide");
  }

  if (!start || !end) {
    throw new Error("Noeud de départ ou d’arrivée invalide");
  }

  const nodes = graph.getNodes();

  if (!nodes.includes(start)) {
    return {
      found: false,
      distance: Infinity,
      path: [],
      message: `Noeud de départ introuvable: ${start}`,
    };
  }

  if (!nodes.includes(end)) {
    return {
      found: false,
      distance: Infinity,
      path: [],
      message: `Noeud d’arrivée introuvable: ${end}`,
    };
  }

  const distances = {};
  const previousNodes = {};
  const visited = new Set();

  nodes.forEach((node) => {
    distances[node] = Infinity;
    previousNodes[node] = null;
  });

  distances[start] = 0;

  while (visited.size < nodes.length) {
    const currentNode = getSmallestDistanceNode(distances, visited);

    if (!currentNode) break;

    if (currentNode === end) break;

    visited.add(currentNode);

    const neighbors = graph.getNeighbors(currentNode);

    neighbors.forEach((neighbor) => {
      if (visited.has(neighbor.node)) return;

      const newDistance = distances[currentNode] + Number(neighbor.weight || 0);

      if (newDistance < distances[neighbor.node]) {
        distances[neighbor.node] = newDistance;
        previousNodes[neighbor.node] = currentNode;
      }
    });
  }

  const path = rebuildPath(previousNodes, start, end);

  if (!path.length || distances[end] === Infinity) {
    return {
      found: false,
      distance: Infinity,
      path: [],
      message: `Aucun chemin trouvé entre ${start} et ${end}`,
    };
  }

  return {
    found: true,
    distance: Number(distances[end].toFixed(2)),
    path,
    message: "Chemin le plus court trouvé",
  };
}

function calculateRouteBetweenZones(graph, startZone, destinationZone) {
  const result = findShortestPath(graph, startZone, destinationZone);

  if (!result.found) {
    return {
      distanceKm: null,
      chemin: [],
      found: false,
      message: result.message,
    };
  }

  return {
    distanceKm: result.distance,
    chemin: result.path,
    found: true,
    message: result.message,
  };
}

module.exports = {
  findShortestPath,
  calculateRouteBetweenZones,
};