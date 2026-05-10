const assert = require("assert");
const { choixTransport } = require("../services/transport.service");

function runTransportTest() {
  assert.strictEqual(choixTransport(20), "Moto");
  assert.strictEqual(choixTransport(100), "Voiture");
  assert.strictEqual(choixTransport(500), "Camionnette");
  assert.strictEqual(choixTransport(2000), "Hors gabarit");

  console.log("✅ transport.test.js OK");
}

module.exports = runTransportTest;

if (require.main === module) {
  runTransportTest();
}