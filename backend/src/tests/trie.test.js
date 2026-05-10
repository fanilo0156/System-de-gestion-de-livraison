const assert = require("assert");
const { Trie } = require("../utils/trie");

function runTrieTest() {
  const trie = new Trie();

  trie.insert("Analakely", { id: 1, destination: "Analakely" });
  trie.insert("Anosy", { id: 2, destination: "Anosy" });
  trie.insert("Ivato", { id: 3, destination: "Ivato" });

  const results = trie.searchPrefix("Ano");

  assert.strictEqual(results.length, 1);
  assert.strictEqual(results[0].destination, "Anosy");

  console.log("✅ trie.test.js OK");
}

module.exports = runTrieTest;

if (require.main === module) {
  runTrieTest();
}