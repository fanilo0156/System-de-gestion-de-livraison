const assert = require("assert");
const HashTable = require("../utils/hashTable");

function runHashTableTest() {
  const table = new HashTable(2);

  table.set("a", 10);
  table.set("c", 30); // collision probable avec size 2
  table.set("idProduit-1", { poids: 5 });

  assert.strictEqual(table.get("a"), 10);
  assert.strictEqual(table.get("c"), 30);
  assert.deepStrictEqual(table.get("idProduit-1"), { poids: 5 });
  assert.strictEqual(table.has("a"), true);
  assert.strictEqual(table.has("unknown"), false);

  console.log("✅ hashTable.test.js OK");
}

module.exports = runHashTableTest;

if (require.main === module) {
  runHashTableTest();
}