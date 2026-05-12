const assert = require("assert");

const {
  buildOpenStreetMapUrl,
  calculateDistancePenalty,
  calculateRouteScore,
  estimateDurationMinutes,
} = require("../services/route.service");

function runRouteServiceTest() {
  const url = buildOpenStreetMapUrl("Analakely Antananarivo");

  assert.ok(url.includes("openstreetmap.org"));
  assert.ok(url.includes("Analakely"));

  assert.strictEqual(calculateDistancePenalty(2), 20);

  const score = calculateRouteScore(550, 2);
  assert.strictEqual(score.priorityScore, 550);
  assert.strictEqual(score.distancePenalty, 20);
  assert.strictEqual(score.routeScore, 530);

  assert.strictEqual(estimateDurationMinutes(10, 20), 30);

  console.log("route.service.test.js OK");
}

runRouteServiceTest();