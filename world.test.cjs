const assert = require("node:assert/strict");
const { planIsland, route, valid } = require("./dist/world.js");
for (const count of [1, 3, 50, 500]) {
  const data = Array.from({ length: count }, (_, id) => ({
    id,
    language: id % 2 ? "Java" : "Go",
  }));
  const a = planIsland(data);
  assert.deepEqual(a, planIsland(data.slice().reverse()));
  assert.equal(new Set(a.plots.map((p) => p.door.join())).size, count);
  for (const p of a.plots) {
    const steps = route([0, 0], p.door);
    assert.deepEqual(steps.at(-1), p.door);
    assert(steps.every((s) => valid(s, a.n)));
  }
}
assert(!valid([1, 1], 3));
assert(!valid([-1, 0], 3));
console.log("PASS walkable routes to every door and deterministic plots");
