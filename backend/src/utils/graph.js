// =======================
// STRUCTURE AVANCÉE : GRAPHE PAR LISTE D’ADJACENCE
// =======================
// Objectif:
// - Représenter les zones / quartiers comme des noeuds
// - Représenter les routes entre zones comme des arêtes
// - Chaque liaison possède un poids: distanceKm, dureeEstimee, cout
//
// Exemple:
// Analakely --2.5km--> Anosy
// Anosy     --4.2km--> Ivato
//
// Cette structure sera utilisée par DijkstraService
// pour trouver le chemin le plus court entre deux zones.

class Graph {
  constructor() {
    // Liste d’adjacence:
    // {
    //   "Analakely": [{ node: "Anosy", weight: 2.5, metadata: {...} }],
    //   "Anosy": [{ node: "Analakely", weight: 2.5, metadata: {...} }]
    // }
    this.adjacencyList = {};
  }

  normalizeNode(node) {
    return String(node || "").trim();
  }

  hasNode(node) {
    const normalizedNode = this.normalizeNode(node);
    return Object.prototype.hasOwnProperty.call(
      this.adjacencyList,
      normalizedNode
    );
  }

  addNode(node) {
    const normalizedNode = this.normalizeNode(node);

    if (!normalizedNode) {
      throw new Error("Nom du noeud invalide");
    }

    if (!this.adjacencyList[normalizedNode]) {
      this.adjacencyList[normalizedNode] = [];
    }

    return normalizedNode;
  }

  addEdge(from, to, weight = 1, metadata = {}, options = {}) {
    const startNode = this.addNode(from);
    const endNode = this.addNode(to);

    const numericWeight = Number(weight);

    if (Number.isNaN(numericWeight) || numericWeight < 0) {
      throw new Error("Poids de liaison invalide");
    }

    const isBidirectional = options.bidirectional !== false;

    this.adjacencyList[startNode].push({
      node: endNode,
      weight: numericWeight,
      metadata,
    });

    if (isBidirectional) {
      this.adjacencyList[endNode].push({
        node: startNode,
        weight: numericWeight,
        metadata,
      });
    }
  }

  getNeighbors(node) {
    const normalizedNode = this.normalizeNode(node);

    return this.adjacencyList[normalizedNode] || [];
  }

  getNodes() {
    return Object.keys(this.adjacencyList);
  }

  getEdges() {
    const edges = [];

    for (const node of this.getNodes()) {
      const neighbors = this.getNeighbors(node);

      neighbors.forEach((neighbor) => {
        edges.push({
          from: node,
          to: neighbor.node,
          weight: neighbor.weight,
          metadata: neighbor.metadata,
        });
      });
    }

    return edges;
  }

  removeNode(node) {
    const normalizedNode = this.normalizeNode(node);

    if (!this.hasNode(normalizedNode)) return false;

    delete this.adjacencyList[normalizedNode];

    for (const currentNode of this.getNodes()) {
      this.adjacencyList[currentNode] = this.adjacencyList[
        currentNode
      ].filter((edge) => edge.node !== normalizedNode);
    }

    return true;
  }

  removeEdge(from, to, options = {}) {
    const startNode = this.normalizeNode(from);
    const endNode = this.normalizeNode(to);
    const isBidirectional = options.bidirectional !== false;

    if (!this.hasNode(startNode) || !this.hasNode(endNode)) {
      return false;
    }

    this.adjacencyList[startNode] = this.adjacencyList[startNode].filter(
      (edge) => edge.node !== endNode
    );

    if (isBidirectional) {
      this.adjacencyList[endNode] = this.adjacencyList[endNode].filter(
        (edge) => edge.node !== startNode
      );
    }

    return true;
  }

  isEmpty() {
    return this.getNodes().length === 0;
  }

  size() {
    return this.getNodes().length;
  }

  clear() {
    this.adjacencyList = {};
  }

  toJSON() {
    return {
      nodes: this.getNodes(),
      edges: this.getEdges(),
      adjacencyList: this.adjacencyList,
    };
  }
}

module.exports = Graph;