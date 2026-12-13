// Each tile spans two road units. Odd/odd coordinates are the centers of buildings.
function valid([u, v], n) {
  return u >= 0 && v >= 0 && u <= 2 * n && v <= 2 * n && !(u % 2 && v % 2);
}
function planIsland(repos) {
  const n = Math.max(3, Math.ceil(Math.sqrt(repos.length + 1)));
  const sorted = [...repos].sort(
    (a, b) =>
      (a.language || "~").localeCompare(b.language || "~", "en") || a.id - b.id,
  );
  const lots = Array.from({ length: n * n }, (_, i) => ({
    u: i % n,
    v: Math.floor(i / n),
  }));
  const radius = (p) => Math.hypot(p.u - (n - 1) / 2, p.v - (n - 1) / 2);
  const plots = lots
    .sort((a, b) => radius(a) - radius(b))
    .slice(0, sorted.length)
    .sort((a, b) => a.u - b.u || a.v - b.v)
    .map(({ u, v }, i) => ({
      repo: sorted[i],
      a: u - (n - 1) / 2,
      b: v - (n - 1) / 2,
      door: [2 * u + 1, 2 * v + 2],
      address: String.fromCharCode(65 + u) + (v + 1),
    }));
  return { n, plots };
}
function route(from, to) {
  const path = [],
    p = [...from];
  const move = (axis, destination) => {
    while (p[axis] !== destination) {
      p[axis] += Math.sign(destination - p[axis]);
      path.push([...p]);
    }
  };
  if (p[0] % 2 && p[1] !== to[1]) move(0, p[0] + (to[0] > p[0] ? 1 : -1));
  if (p[1] % 2 && p[0] !== to[0]) move(1, p[1] + (to[1] > p[1] ? 1 : -1));
  if (to[0] % 2) {
    move(1, to[1]);
    move(0, to[0]);
  } else {
    move(0, to[0]);
    move(1, to[1]);
  }
  return path;
}
if (typeof module !== "undefined")
  module.exports = { planIsland, valid, route };
if (typeof window !== "undefined")
  (() => {
    let state = null,
      held = new Set();
    const hud = $("world"),
      city = $("island"),
      dest = $("places"),
      door = $("worldEnter");
    const project = ([u, v], s) => [
      s.cx + ((u - v - s.pos[0] + s.pos[1]) * s.scale) / 2,
      s.cy + (u + v - s.pos[0] - s.pos[1]) * s.scale * 0.255,
    ];
    function start(user) {
      const visible = all.slice(0, +$("clock").value);
      const repos = profiles.find((p) => p.name === user).repos;
      const { n, plots } = planIsland(repos),
        ids = new Set(visible.map((r) => r.id));
      const visiblePlots = plots.filter((p) => ids.has(p.repo.id));
      const earliest = visible.find((r) => r.owner.login === user);
      if (!earliest) return;
      const first = visiblePlots.find((p) => p.repo.id === earliest.id);
      const star = visiblePlots.reduce((a, b) =>
        a.repo.stargazers_count >= b.repo.stargazers_count ? a : b,
      );
      const pos = first.door.slice();
      state = {
        n,
        user,
        plots: visiblePlots,
        byLot: new Map(visiblePlots.map((p) => [p.a + "," + p.b, p.repo])),
        star,
        first,
        pos,
        anchor: pos,
        queue: [],
        scale: mobile() ? 87 : 126,
        dir: 1,
        stride: 0,
      };
      dest.replaceChildren(
        ...visiblePlots.map(
          (p, i) => new Option(p.address + " · " + p.repo.name, i),
        ),
      );
      city.value = user;
      hud.hidden = false;
      document.body.classList.add("roaming");
      held.clear();
      hover = null;
      flight = null;
      arrive();
      $("roamKeys").focus({ preventScroll: true });
    }
    function arrive() {
      const s = state;
      s.near = s.plots.find(
        (p) => p.door[0] === s.anchor[0] && p.door[1] === s.anchor[1],
      );
      door.disabled = !s.near;
      door.textContent = s.near
        ? "Enter " + building(s.near.repo)
        : "Choose a door";
      if (s.near) {
        const p = s.near,
          r = p.repo;
        dest.selectedIndex = s.plots.indexOf(p);
        $("locationStory").textContent = [
          p === s.first ? "First project" : null,
          p === s.star && r.stargazers_count
            ? "Most starred · " + r.stargazers_count + " stars"
            : null,
          r.archived ? "Archive" : r.fork ? "Fork" : null,
          r.language,
          day(r),
        ]
          .filter(Boolean)
          .join("  ·  ");
      } else
        $("locationStory").textContent =
          "Tap a building or choose its address above.";
    }
    function go(target) {
      const s = state;
      if (!target || !s) return;
      held.clear();
      s.queue = route(s.anchor, target.door);
      s.pos = s.anchor.slice();
      if (reduce) {
        s.pos = s.anchor = target.door;
        s.queue = [];
      }
      if (!s.queue.length) {
        arrive();
        return;
      }
      dest.selectedIndex = s.plots.indexOf(target);
      door.disabled = true;
      door.textContent = "Walking…";
      $("locationStory").textContent = "On the way to " + target.repo.name;
    }
    function leave() {
      held.clear();
      state = null;
      hud.hidden = true;
      document.body.classList.remove("roaming");
      hover = null;
      $("explore").focus();
    }
    $("explore").onclick = () => {
      stop();
      closePanel();
      const names = [
        ...new Set(all.slice(0, +$("clock").value).map((r) => r.owner.login)),
      ];
      if (!names.length)
        return tip("Move the timeline forward to reveal a project.");
      city.replaceChildren(...names.map((n) => new Option(n, n)));
      city.hidden = names.length === 1;
      tip("");
      start(names[0]);
    };
    city.onchange = () => start(city.value);
    dest.onchange = () => go(state.plots[dest.selectedIndex]);
    $("goPlace").onclick = () => go(state.plots[dest.selectedIndex]);
    $("worldClose").onclick = leave;
    $("worldPlus").onclick = () =>
      (state.scale = Math.min(210, state.scale * 1.2));
    $("worldMinus").onclick = () =>
      (state.scale = Math.max(42, state.scale / 1.2));
    door.onclick = () => {
      if (!state?.near || door.disabled) return;
      held.clear();
      window.visitStreet(state.near.repo, true);
    };
    const dir = {
      arrowleft: "l",
      a: "l",
      arrowright: "r",
      d: "r",
      arrowup: "u",
      w: "u",
      arrowdown: "d",
      s: "d",
    };
    const ready = () =>
      state && $("street").hidden && !$("modal").open && !$("saveSheet").open;
    window.addEventListener("keydown", (e) => {
      if (
        !ready() ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.target.tagName === "SELECT"
      )
        return;
      const k = dir[e.key.toLowerCase()];
      if (k) {
        held.add(k);
        if (!e.repeat) advance(0.02);
        e.preventDefault();
      }
      if (e.key === "Escape") leave();
      if (e.key.toLowerCase() === "e" && !e.repeat) door.click();
    });
    window.addEventListener("keyup", (e) =>
      held.delete(dir[e.key.toLowerCase()]),
    );
    window.addEventListener("blur", () => held.clear());
    for (const b of hud.querySelectorAll("[data-dir]")) {
      b.onpointerdown = (e) => {
        b.setPointerCapture(e.pointerId);
        held.add(b.dataset.dir);
        advance(0.02);
      };
      b.onlostpointercapture = () => held.delete(b.dataset.dir);
      b.onclick = (e) => {
        if (!e.detail) {
          held.add(b.dataset.dir);
          advance(0.02);
          held.delete(b.dataset.dir);
        }
      };
    }
    function advance(dt) {
      if (!ready()) return;
      const s = state;
      s.cx = W / 2;
      s.cy = H * 0.52;
      let x = Number(held.has("r")) - Number(held.has("l")),
        y = Number(held.has("d")) - Number(held.has("u"));
      const [u, v] = s.anchor;
      if ((x || y) && s.pos[0] === u && s.pos[1] === v) {
        const du = Math.sign(x + y),
          dv = Math.sign(y - x);
        const moves = [
          [du, dv],
          [du, 0],
          [0, dv],
        ].filter(([a, b]) => a || b);
        const next = moves
          .map(([a, b]) => [u + a, v + b])
          .find((p) => valid(p, s.n));
        if (next) {
          s.queue = [next];
          door.disabled = true;
          door.textContent = "Walking…";
        }
      }
      if (!s.queue.length) return;
      const [a, b] = s.queue[0],
        da = a - s.pos[0],
        db = b - s.pos[1],
        distance = Math.hypot(da, db),
        fraction = Math.min(
          1,
          (dt * (s.queue.length > 10 ? 13 : 4.6)) / distance,
        );
      s.pos = [s.pos[0] + da * fraction, s.pos[1] + db * fraction];
      s.stride += dt * 16;
      if (da !== db) s.dir = Math.sign(da - db);
      if (fraction === 1) {
        s.pos = s.anchor = s.queue.shift();
        if (!s.queue.length) arrive();
      }
    }
    function draw() {
      const s = state;
      if (!s) return;
      C.save();
      if (s.queue.length) {
        C.strokeStyle = "#ffe48d";
        C.lineWidth = 4;
        C.setLineDash([5, 6]);
        C.beginPath();
        C.moveTo(s.cx, s.cy);
        for (const point of s.queue) C.lineTo(...project(point, s));
        C.stroke();
      }
      C.restore();
      C.save();
      C.translate(s.cx, s.cy);
      const z = clamp(s.scale / 85, 0.8, 2);
      C.scale(z, z);
      window.worldSprite(C, s.dir, s.queue.length && !reduce ? s.stride : 0);
      C.restore();
    }
    window.roam = {
      get current() {
        return state;
      },
      advance,
      draw,
      reset: leave,
      returning: () => {
        $("roamKeys").focus();
      },
      pick: (r) => go(state.plots.find((p) => p.repo === r)),
    };
  })();
