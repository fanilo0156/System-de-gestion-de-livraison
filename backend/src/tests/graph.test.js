const assert = require("assert");
const Graph = require("../utils/graph");

function runGraphTest() {
  const graph = new Graph();

  graph.addNode("Analakely");
  graph.addNode("Anosy");

  graph.addEdge("Analakely", "Anosy", 2.5, {
    dureeEstimee: 10,
    typeRoute: "urbaine",
  });

  graph.addEdge("Anosy", "Ivato", 12, {
    dureeEstimee: 35,
    typeRoute: "principale",
  });

  assert.strictEqual(graph.hasNode("Analakely"), true);
  assert.strictEqual(graph.hasNode("Anosy"), true);
  assert.strictEqual(graph.hasNode("Ivato"), true);

  const voisinsAnalakely = graph.getNeighbors("Analakely");

  assert.strictEqual(voisinsAnalakely.length, 1);
  assert.strictEqual(voisinsAnalakely[0].node, "Anosy");
  assert.strictEqual(voisinsAnalakely[0].weight, 2.5);

  const voisinsAnosy = graph.getNeighbors("Anosy");

  assert.strictEqual(voisinsAnosy.length, 2);

  assert.strictEqual(graph.size(), 3);

  console.log(" graph.test.js OK");
}

module.exports = runGraphTest;

if (require.main === module) {
  runGraphTest();
}