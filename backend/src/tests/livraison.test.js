const PriorityQueue = require("../utils/priorityQueue");

const pq = new PriorityQueue();

// insert
pq.insert({ id: 1, score: 50 });
pq.insert({ id: 2, score: 90 });
pq.insert({ id: 3, score: 70 });

console.log("Extract 1:", pq.extractMax());
console.log("Extract 2:", pq.extractMax());
console.log("Extract 3:", pq.extractMax());