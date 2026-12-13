const assert = require("node:assert/strict"),
  trail = require("./dist/trail.js");
const a = { created_at: "2019-01-01", stargazers_count: 0 },
  b = { created_at: "2021-01-01", stargazers_count: 2 },
  c = {
    created_at: "2020-01-01",
    pushed_at: "2026-01-01",
    stargazers_count: 2,
  };
assert.deepEqual(trail([]), []);
assert.deepEqual(
  trail([b, a, c]).map((s) => s.repo),
  [a, b, c],
);
assert.equal(trail([c])[0].why.length, 3);
assert.equal(trail([{ ...a, pushed_at: "invalid" }])[0].why.length, 1);
assert.deepEqual(
  trail([a, b]).map((s) => s.repo),
  [a, b],
);
assert.deepEqual(
  trail([c, b, a]).map((s) => s.repo),
  [a, c],
);
console.log("PASS trail selection and evidence");
const { makeChapters } = trail;
assert.deepEqual(makeChapters([]), []);
const solo = { ...a, name: "a", owner: { login: "a" } };
assert.deepEqual(
  makeChapters([solo]).map((c) => c.kind),
  ["arrival", "visit", "end"],
);
const tour = makeChapters([
  solo,
  { ...solo, ...b },
  { ...solo, owner: { login: "b" } },
]);
assert.equal(tour.filter((c) => c.kind === "growth")[0].batch.length, 2);
assert.equal(tour.at(-1).kind, "end");
console.log("PASS single and multiple city chapters");
const extra = {
  ...solo,
  name: "newer",
  created_at: "2019-01-02",
  stargazers_count: 2,
  description: "A tiny library",
};
const story = makeChapters([solo, extra]);
assert.match(story[1].line, /1 day later/);
assert.equal(
  story.find((s) => s.repo === extra && s.kind === "visit").insideLine,
  extra.description,
);
assert.equal(tour.filter((c) => c.kind === "arrival").length, 2);
assert.equal(
  tour.some((c) => c.line.includes("undefined")),
  false,
);
console.log("PASS story dates, project details and city transfers");
