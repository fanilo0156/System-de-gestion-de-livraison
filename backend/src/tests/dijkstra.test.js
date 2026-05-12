const assert = require("assert");

const Graph = require("../utils/graph");
const {
  findShortestPath,
  calculateRouteBetweenZones,
} = require("../services/dijkstra.service");

function runDijkstraTest() {
  const graph = new Graph();

  graph.addEdge("Analakely", "Anosy", 2);
  graph.addEdge("Anosy", "Ivato", 8);
  graph.addEdge("Analakely", "Behoririka", 1);
  graph.addEdge("Behoririka", "Ivato", 4);
  graph.addEdge("Analakely", "Ivato", 20);

  const result = findShortestPath(graph, "Analakely", "Ivato");

  assert.strictEqual(result.found, true);
  assert.strictEqual(result.distance, 5);
  assert.deepStrictEqual(result.path, ["Analakely", "Behoririka", "Ivato"]);

  const route = calculateRouteBetweenZones(graph, "Analakely", "Ivato");

  assert.strictEqual(route.found, true);
  assert.strictEqual(route.distanceKm, 5);
  assert.deepStrictEqual(route.chemin, ["Analakely", "Behoririka", "Ivato"]);

  const impossible = findShortestPath(graph, "Analakely", "ZoneInexistante");

  assert.strictEqual(impossible.found, false);
  assert.deepStrictEqual(impossible.path, []);

  console.log(" dijkstra.test.js OK");
}

module.exports = runDijkstraTest;

if (require.main === module) {
  runDijkstraTest();
}