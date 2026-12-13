const vm = require("node:vm"),
  assert = require("node:assert/strict"),
  fs = require("fs");
const ctx = {
  document: {
    getElementById: () => ({
      setAttribute() {},
      getContext: () => ({ scale() {} }),
    }),
  },
  Image: class {},
  matchMedia: () => ({ matches: false }),
  devicePixelRatio: 1,
  innerWidth: 900,
  innerHeight: 700,
  requestAnimationFrame() {},
  location: { hash: "" },
  AbortSignal,
};
ctx.URL = URL;
vm.createContext(ctx);
function run(code) {
  return vm.runInContext(code, ctx);
}
run(fs.readFileSync("dist/app.js", "utf8"));
assert.equal(
  run("parse('https://github.com/SomeOne/, @someone, other').join()"),
  "someone,other",
);
for (let x of ["", "a,b,c,d,e,f", "../test", "bad<x>"])
  assert.throws(() => run("parse(" + JSON.stringify(x) + ")"));
async function test() {
  for (let count of [0, 1, 20, 100, 321, 550]) {
    ctx.fetch = async (url) => ({
      ok: true,
      json: () =>
        Array.from(
          {
            length: Math.min(
              100,
              Math.max(0, count - (Number(url.split("=").pop()) - 1) * 100),
            ),
          },
          (_, i) => ({
            owner: { login: "user" },
            id: count - Number(url.split("=").pop()) * 100 - i,
            fork: i % 2 === 0,
          }),
        ),
    });
    let p = await run("cache.clear();profile('user')");
    assert.equal(p.repos.length, Math.min(count, 500));
    assert.equal(!!p.issue, count >= 500);
    if (count) assert.equal(p.repos.at(-1).fork, true);
  }
  ctx.fetch = async () => ({ ok: false, status: 403 });
  await assert.rejects(run("profile('blocked')"), /limit/);
  console.log(
    "PASS names, URLs, invalid input, duplicate names, profiles with 0/1/20/100/321/550 projects, fork retention, API limit",
  );
}
test();
assert.equal(run("subset([{fork:true},{fork:false}],true,'').length"), 1);
assert.equal(
  run(
    "subset([{language:'JavaScript'},{language:null}],false,'Unclassified').length",
  ),
  1,
);
assert.equal(
  run("counts([{language:'Go'},{language:'C'},{language:'Go'}])[0][1]"),
  2,
);
assert.equal(run("building({name:'502-mobile-game'})"), "Arcade");
assert.equal(run("building({name:'shop',fork:true})"), "Branch office");
assert.equal(run("building({name:'old',archived:true})"), "Museum");
assert.equal(run("building({name:'tiny',size:15})"), "House");
assert.equal(run("building({name:'chess',topics:['game']})"), "Arcade");
assert.equal(run("parse('https://github.com/octocat/')[0]"), "octocat");
assert.equal(run("parse('octocat,torvalds').length"), 2);
assert.equal(fs.existsSync("dist/PLAN.md"), false);
assert.match(fs.readFileSync("dist/index.html", "utf8"), /id="motion"/);
for (const [type, login, expected] of [
  ["User", "alex", 1],
  ["Bot", "alex", 0],
  ["User", "different", 0],
]) {
  ctx.railFixture = { type, login };
  assert.equal(
    run(
      "sharedRailways(new Map([[{owner:{login:'one'}},[railFixture]],[{owner:{login:'two'}},[{login:'alex',type:railFixture.type}]]]),[{name:'one'},{name:'two'}]).length",
    ),
    expected,
  );
}
console.log("PASS shared railways, bot exclusion, unrelated profiles");

const policy = Object.fromEntries(
  JSON.parse(fs.readFileSync("vercel.json", "utf8")).headers[0].headers.map(
    ({ key, value }) => [key, value],
  ),
);
const html = fs.readFileSync("dist/index.html", "utf8");
assert.match(policy["Content-Security-Policy"], /script-src 'self';/);
assert.match(policy["Content-Security-Policy"], /frame-ancestors 'none'/);
assert.equal(policy["X-Content-Type-Options"], "nosniff");
assert.ok(
  html.includes(
    policy["Content-Security-Policy"].split("; frame-ancestors")[0],
  ),
);
assert.doesNotMatch(html, /\son\w+\s*=/i);
assert.equal(
  run("githubLink('https://github.com/user/project')"),
  "https://github.com/user/project",
);
for (const link of ["http://github.com", "https://example.org", "invalid"]) {
  assert.equal(run("githubLink(" + JSON.stringify(link) + ")"), "#");
}
console.log("PASS browser policy and GitHub link restrictions");
