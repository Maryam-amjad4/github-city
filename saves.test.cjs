const assert = require("node:assert/strict");
const journal = require("./dist/saves.js"),
  trail = require("./dist/trail.js");
const repo = {
  name: "café",
  full_name: "demo/café",
  owner: { login: "demo" },
  description: "Project\nnotes",
  created_at: "2025-06-06",
  pushed_at: "2026-01-01",
  stargazers_count: 9,
};
const output = journal(
  [repo],
  ["other/private", repo.full_name],
  [["Pet the cat", true]],
  trail([repo]),
  "2026-12-13",
);
assert.match(output, /1 of 1 visible buildings visited/);
assert(!output.includes("other/private"));
assert.match(output, /Project notes/);
assert.match(output, /https:\/\/github.com\/demo\/café/);
assert.match(output, /\[x\] Pet the cat/);
assert.match(trail.makeChapters([repo])[1].line, /9 stars/);
assert.equal(trail.makeChapters([repo])[1].insideLine, repo.description);
console.log("PASS journal scope, links, UTF-8, quest state and tour captions");
const image = journal.skyline(
  [{ ...repo, id: 1, name: "A & B" }],
  ["red", "blue"],
);
assert.match(image, /A &amp; B/);
assert.match(image, /width="760" height="175"/);
