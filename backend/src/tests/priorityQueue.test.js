const assert = require("assert");
const PriorityQueue = require("../utils/priorityQueue");

function runPriorityQueueTest() {
  const queue = new PriorityQueue();

  queue.insert({ id: 1, score: 120 });
  queue.insert({ id: 2, score: 500 });
  queue.insert({ id: 3, score: 300 });

  const first = queue.extractMax();

  assert.strictEqual(first.score, 500);
  assert.strictEqual(first.id, 2);

  console.log("✅ priorityQueue.test.js OK");
}

module.exports = runPriorityQueueTest;

if (require.main === module) {
  runPriorityQueueTest();
}