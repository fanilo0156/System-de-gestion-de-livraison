const runPriorityQueueTest = require("./priorityQueue.test");
const runHashTableTest = require("./hashTable.test");
const runTrieTest = require("./trie.test");
const runTransportTest = require("./transport.test");
const runPriorityTest = require("./priority.test");
const runGraphTest = require("./graph.test");
const runDijkstraTest = require("./dijkstra.test");

function runAllTests() {
  runPriorityQueueTest();
  runHashTableTest();
  runTrieTest();
  runTransportTest();
  runPriorityTest();
  runGraphTest();
  runDijkstraTest();

  console.log("\n Tous les tests algorithmiques sont passés.");
}

runAllTests();