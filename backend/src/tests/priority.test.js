const assert = require("assert");

const {
  normalizePriorite,
  calculatePriorityScore,
} = require("../services/priority.service");

function runPriorityTest() {
  assert.strictEqual(normalizePriorite(0), 1);
  assert.strictEqual(normalizePriorite(8), 5);
  assert.strictEqual(normalizePriorite(3), 3);

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const urgentScore = calculatePriorityScore(5, yesterday);
  const normalScore = calculatePriorityScore(3, nextWeek);

  assert.ok(urgentScore > normalScore);

  console.log("✅ priority.test.js OK");
}

module.exports = runPriorityTest;

if (require.main === module) {
  runPriorityTest();
}