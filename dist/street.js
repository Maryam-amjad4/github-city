(() => {
  let lane = $("lane"),
    g = lane.getContext("2d"),
    pitch = 180,
    ink = "#1b223b",
    cream = "#fff1cd",
    gold = "#ffbd4d",
    hot = "#ff6b77",
    aqua = "#58e2dc";
  let L,
    H0,
    mid,
    floor,
    x = 0,
    cam = 0,
    dir = 1,
    clock = 0,
    steps = 0,
    room = null,
    street = [],
    active = false,
    goal = null,
    autoEnter = false,
    avatar = 0,
    mode = 0,
    prevFocus,
    boat = 0,
    keys = new Set(),
    visits = new Map(),
    previous = "";
  const shirts = ["#ef573e", "#23a699", "#ac66e0", "#ffc338"],
    styles = ["Harbour day", "Tokyo night"],
    mod = (n, m) => ((n % m) + m) % m;
  function rect(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
  }
  function stroke(x, y, w, h, c, b = ink) {
    rect(x - 1, y - 1, w + 2, h + 2, b);
    rect(x, y, w, h, c);
  }
  function word(s, x, y, size, c = cream, max = 500) {
    g.textAlign = "center";
    g.font = "bold " + size + "px monospace";
    g.fillStyle = c;
    g.fillText(s, Math.round(x), Math.round(y), max);
  }
  function circle(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      let w = Math.round(Math.sqrt(r * r - i * i));
      rect(x - w, y + i, 2 * w + 1, 1, c);
    }
  }
  function light(x, y, r, c) {
    let f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, c);
    f.addColorStop(1, "transparent");
    g.fillStyle = f;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function person(X, Y, color, face, walk, main = false) {
    g.save();
    g.translate(Math.round(X), Math.round(Y));
    g.scale(face, 1);
    rect(-8, -2, 17, 3, "#15133264");
    if (main && ride && !film && !room) {
      for (let i of [-10, 10]) {
        circle(i, -4, 6, ink);
        circle(i, -4, 4, cream);
        circle(i, -4, 2, color);
      }
      rect(-10, -9, 20, 2, color);
      rect(9, -17, 2, 13, ink);
    }
    let k = walk ? Math.round(Math.sin(walk) * 3) : 0;
    for (let a of [-1, 1]) {
      rect(a * (3 + k) - 2, -9, 4, 8, ink);
      rect(a * (3 + k) - 2, -3, 6, 2, cream);
    }
    g.translate(0, Math.abs(k) > 1 ? -1 : 0);
    stroke(-6, -17, 12, 10, color);
    stroke(-8, -16, 4, 8, "#914630");
    rect(2 - k, -15, 4, 6, "#f7a776");
    rect(1 - k, -16, 5, 4, color);
    stroke(-6, -27, 13, 10, "#f4b479");
    rect(5, -24, 2, 3, ink);
    rect(-6, -26, 5, 7, "#583531");
    rect(-7, -28, 12, 4, "#583531");
    if (!main && weather === 1 && !room) {
      rect(8, -40, 1, 27, ink);
      for (let k = 0; k < 10; k++) rect(-6 - k, -43 + k, 14 + 2 * k, 1, color);
    }
    if (main) {
      rect(-6, -27, 13, 10, tones[tone]);
      rect(5, -24, 2, 3, ink);
      rect(-6, -27, 5, 7, "#583531");
      rect(-7, -28, 12, 4, "#583531");
      rect(2 - k, -14, 4, 5, tones[tone]);
      if (hat === 0) {
        stroke(-7, -31, 13, 5, gold);
        rect(-4, -28, 14, 3, ink);
        rect(-5, -28, 15, 2, gold);
      }
      if (hat === 1) {
        stroke(-7, -31, 14, 5, color);
        rect(-8, -28, 16, 3, cream);
        circle(0, -34, 3, cream);
      }
      if (hat === 2) {
        for (let u of [-6, 3]) {
          stroke(u, -36, 4, 10, cream);
          rect(u + 1, -35, 2, 7, hot);
        }
        rect(-7, -28, 14, 3, cream);
      }
      rect(-4, -14, 6, 2, cream);
      if (diary.cats.length) {
        rect(-7, -18, 13, 3, hot);
        rect(-11, -17, 7, 3, hot);
      }
      if (diary.stamps.length >= 3) rect(-8, -15, 4, 6, gold);
      if (pose === 1) {
        rect(7, -24, 3, 12, color);
        rect(7, -25, 3, 4, tones[tone]);
      }
      if (pose === 2 || heart > clock) {
        word("♥", -16, -29, 12, hot);
      }
      if (pet) {
        g.save();
        g.translate(-20, walk ? Math.round(-Math.abs(Math.sin(walk)) * 3) : 0);
        const fur = pet === 1 ? "#f49842" : "#34304b";
        stroke(-5, -7, 10, 5, fur);
        stroke(0, -11, 8, 7, fur);
        for (let u of [0, 6]) {
          rect(u, -14, 2, 4, fur);
          rect(u, -3, 2, 2, ink);
        }
        rect(3, -9, 1, 2, cream);
        rect(7, -9, 1, 2, cream);
        rect(-8, -7, 4, 2, fur);
        rect(-9, -11, 2, 6, fur);
        rect(-9, -12, 2, 2, cream);
        rect(0, -5, 7, 1, hot);
        g.restore();
      }
    }
    g.restore();
  }
  function tree(X, Y, i) {
    rect(X - 3, Y - 32, 6, 33, ink);
    rect(X - 2, Y - 26, 2, 26, "#a45842");
    let pal = mode
      ? ["#2a254b", "#743664", "#be5283"]
      : ["#1b645a", "#339166", "#89c454"];
    for (let j = 0; j < 4; j++) {
      let u = X + [-7, 7, 0, -4][j],
        v = Y - 24 - [0, 2, 13, 21][j];
      circle(u, v, 11, pal[0]);
      circle(u - 1, v - 3, 10, pal[1]);
      circle(u - 4, v - 7, 6, pal[2]);
    }
  }
  function backdrop() {
    const district = film?.chapters[film.i].repo || street[closest()];
    const rural =
        (film ? film.counts.get(district.owner.login) : street.length) < 6,
      neon = building(district) === "Arcade",
      tech = ["Lab", "Mobile", "Tower"].includes(building(district));
    let bg = g.createLinearGradient(0, 0, 0, floor);
    bg.addColorStop(
      0,
      mode
        ? "#151039"
        : neon
          ? "#8058ac"
          : rural
            ? "#79c6d7"
            : tech
              ? "#639ada"
              : "#56b6e7",
    );
    bg.addColorStop(0.64, mode ? "#a13d84" : "#ffedc2");
    bg.addColorStop(1, mode ? "#fa7962" : "#e79c87");
    rect(0, 0, L, H0, bg);
    let sun = L * 0.76,
      h =
        floor *
        (film && mode ? 0.32 + 0.28 * Math.min(1, film.elapsed / 5) : 0.37);
    light(sun, h, 65, "#ffe1a585");
    circle(sun, h, 20, mode ? "#ff99a5" : "#fffad4");
    for (let i = 0; i < 35; i++) {
      let u = mod(rnd(i) * L - cam * 0.06 + clock * 1.4, L + 80) - 40,
        v = rnd(13 + i) * floor * 0.55;
      if (mode) rect(u, v, 1, 1, cream);
      else {
        rect(u, v, 34, 3, "#fff7e5af");
        rect(u + 7, v - 3, 19, 4, "#fff7e5af");
      }
    }
    if (rural) {
      for (let j = 0; j < 2; j++)
        for (let k = -2; k < L / 90 + 3; k++)
          circle(
            k * 90 - mod(cam * (0.1 + j * 0.12), 90),
            floor + 6,
            Math.round(110 - j * 27 + Math.sin(k) * 12),
            mode ? ["#393452", "#232d45"][j] : ["#77abab", "#4e9077"][j],
          );
    } else
      for (let j = 0; j < 2; j++)
        for (let i = -2; i < L / 18 + 2; i++) {
          let shift = cam * (0.1 + 0.13 * j),
            id = i + Math.floor(shift / 18),
            u = i * 18 - mod(shift, 18),
            v = floor - 40 - rnd(id + 99 * j) * (floor * 0.46) - j * -25;
          rect(
            u,
            v,
            19,
            floor - v,
            mode ? ["#54315c", "#36294d"][j] : ["#afc5cc", "#759ca9"][j],
          );
          rect(u + 3, v - 5, 3, 6, mode ? "#453054" : "#98b6be");
          for (let k = 0; k < 9; k++)
            rect(
              u + 3 + (k % 2) * 8,
              v + 3 + 6 * Math.floor(k / 2),
              4,
              3,
              mode ? "#ef808c" : "#c9dee0",
            );
        }
    rect(0, floor - 36, L, 38, mode ? "#744569" : "#9ba29a");
    rect(0, floor - 36, L, 3, cream);
    rect(0, floor, L, H0 - floor, mode ? "#17182f" : "#455064");
    for (let i = -1; i < L / 36 + 2; i++) {
      let u = i * 36 - mod(cam, 36);
      rect(u, floor - 34, 1, 34, "#20204133");
      rect(u, floor - 4, 34, 3, mode ? "#f68584" : cream);
      rect(u, floor + 23, 19, 2, "#fdf6c583");
    }
  }
  function facade(r, X) {
    let type = building(r),
      seed = r.id,
      home = ["House", "Library", "Studio", "Museum"].includes(type),
      arc = type === "Arcade",
      tower = ["Branch office", "Tower", "Lab"].includes(type),
      shop = ["Market", "Arcade", "Studio"].includes(type);
    let body = mode
        ? "#332944"
        : ["#ffd396", "#f3aa85", "#a7dfcb", "#f6e6bd"][seed % 4],
      accent = (
        mode
          ? [hot, aqua, "#e89eff", gold]
          : ["#cd4933", "#236a74", "#92456d", "#3662a0"]
      )[seed % 4],
      Y = floor - 31,
      top = Y - (tower ? 116 + (seed % 22) : home ? 79 : 92);
    g.save();
    g.translate(Math.round(X), 0);
    rect(-76, Y - 2, 161, 6, "#171b3133");
    stroke(-69, top, 138, Y - top, body);
    rect(57, top, 12, Y - top, mode ? "#201c36" : "#00000020");
    for (let i = 0; i < 48; i++)
      rect(
        rnd(i + seed) * 122 - 63,
        top + 3 + rnd(i + seed * 2) * (Y - top - 5),
        6,
        2,
        "#25143116",
      );
    if (home) {
      rect(32, top - 26, 10, 28, "#763643");
      for (let i = 0; i < 10; i++) {
        rect(-36 - i * 4, top - 30 + i * 3, 72 + i * 8, 4, ink);
        rect(
          -35 - i * 4,
          top - 30 + i * 3,
          70 + i * 8,
          2,
          mode ? "#51375d" : accent,
        );
      }
    } else {
      stroke(-73, top - 5, 146, 7, mode ? "#2b2743" : accent);
      stroke(25, top - 17, 28, 11, mode ? "#454067" : "#9ab8be");
      for (let i = 0; i < 4; i++) rect(28 + i * 5, top - 14, 3, 5, ink);
      rect(-42, top - 25, 2, 20, ink);
      rect(-48, top - 20, 14, 2, ink);
      if (type === "Lab") {
        circle(-10, top - 12, 14, aqua);
        circle(-15, top - 17, 4, cream);
      }
    }
    for (let j = top + 7; j < Y - 67; j += 22)
      for (let i = 0; i < 6; i++) {
        let u = -60 + i * 21;
        stroke(
          u,
          j,
          14,
          15,
          mode && rnd(i + j) > 0.25 + 0.18 * Math.sin(clock * 0.5 + i + j)
            ? gold
            : "#38637b",
        );
        rect(u + 2, j + 2, 10, 3, "#ffffff5c");
        rect(u + 6, j, 1, 15, ink);
        rect(u - 2, j + 15, 18, 2, ink);
      }
    stroke(-64, Y - 66, 128, 19, mode ? ink : cream);
    rect(-63, Y - 65, 126, 1, accent);
    word(
      r.name.length > 23 ? r.name.slice(0, 21) + "…" : r.name,
      0,
      Y - 52,
      11,
      mode ? accent : ink,
      117,
    );
    for (let i of [-56, 18]) {
      stroke(i, Y - 38, 38, 30, mode ? "#252146" : "#417691");
      rect(i + 1, Y - 36, 36, 6, mode ? accent : "#a4e1e6");
      for (let j = 0; j < 5; j++) {
        let h = 4 + rnd(seed + j) * 10;
        rect(i + 3 + j * 6, Y - 10 - h, 4, h, [cream, hot, gold, aqua][j % 4]);
      }
      rect(i + 18, Y - 38, 2, 31, ink);
      rect(i - 2, Y - 8, 42, 3, accent);
    }
    stroke(-12, Y - 39, 24, 39, ink);
    rect(-9, Y - 35, 18, 32, mode ? accent : "#825039");
    rect(-7, Y - 32, 14, 17, mode ? ink : "#80becb");
    rect(5, Y - 12, 2, 2, gold);
    if (shop)
      for (let j = 0; j < 14; j++) {
        rect(-63 + j * 9, Y - 46, 9, 10, j % 2 ? cream : accent);
        rect(-63 + j * 9, Y - 36, 8, 3, j % 2 ? cream : accent);
      }
    else rect(-63, Y - 45, 126, 4, accent);
    if (arc || mode) {
      stroke(56, Y - 88, 18, 55, ink);
      for (let i = 0; i < Math.min(6, type.length); i++)
        word(type[i].toUpperCase(), 65, Y - 79 + i * 8, 8, accent);
      light(65, Y - 60, 28, accent + "50");
    }
    if (diary.stamps.includes(r.full_name)) {
      circle(-59, Y - 67, 7, "#136650");
      word("✓", -59, Y - 64, 10, cream);
    }
    tree(-79, Y + 4, seed);
    rect(76, Y - 47, 2, 49, ink);
    rect(69, Y - 48, 10, 2, ink);
    rect(68, Y - 46, 8, 5, gold);
    if (mode) light(72, Y - 43, 20, "#ffcc8688");
    if (home)
      for (let j = 0; j < 3; j++) {
        const v = mod(clock * 11 + j * 10, 30);
        circle(
          37 + Math.sin(v / 7) * 4,
          top - 30 - v,
          2 + Math.floor(v / 9),
          "#fff5dc77",
        );
      }
    if (type === "Fort") {
      for (let j = -64; j <= 60; j += 18) stroke(j, top - 13, 10, 10, accent);
    }
    if (type === "Mobile") {
      for (let j = 0; j < 4; j++)
        rect(-30 + j * 5, top - 10 - j * 4, 3, 5 + j * 4, aqua);
    }
    if (type === "Mill") {
      g.save();
      g.translate(-20, top - 10);
      g.rotate(clock * 0.6);
      for (let j = 0; j < 4; j++) {
        g.rotate(Math.PI / 2);
        stroke(0, 0, 5, 26, cream);
      }
      g.restore();
    }
    if (r.pushed_at && Date.now() - Date.parse(r.pushed_at) < 90 * 86400000)
      for (let k = 0; k < 4; k++) {
        rect(26 + k * 7, Y - 4, 1, 6, "#287754");
        circle(26 + k * 7, Y - 5, 2, k % 2 ? gold : hot);
      }
    if (!film && r === hiddenCat()) {
      const v = top - (home ? 32 : 9);
      catSpot = [X - 13, v - 3];
      stroke(-22, v - 5, 17, 5, "#ed9943");
      rect(-11, v - 9, 7, 6, "#ed9943");
      rect(-10, v - 6, 4, 1, ink);
      rect(-10, v - 11, 2, 3, ink);
      rect(-5, v - 11, 2, 3, ink);
      word("z", -1, v - 12 + Math.sin(clock), 8, ink);
    }
    if (Math.abs(mid + x - cam - X) < 27) {
      let v = Y - 9 + Math.sin(clock * 4) * 2;
      for (let i = 0; i < 5; i++) rect(-5 + i, v + i, 11 - 2 * i, 1, gold);
    }
    g.restore();
  }
  function tram() {
    let u = mod(clock * 38 - cam * 0.5, L + 320) - 205,
      Y = floor + 9;
    for (let j = 0; j < 2; j++) {
      let p = u + j * 86;
      stroke(p, Y, 84, 30, mode ? "#b03f69" : "#c34432");
      for (let h = 0; h < 5; h++) {
        stroke(p + 4 + h * 16, Y + 4, 12, 13, mode ? gold : "#91ccdb");
        rect(p + 5 + h * 16, Y + 5, 10, 3, cream);
      }
      rect(p, Y + 20, 84, 3, cream);
      for (let k of [14, 69]) circle(p + k, Y + 31, 4, ink);
    }
  }
  function inside(r) {
    let Y = floor - 27,
      A = mid - 111,
      kind = building(r);
    rect(0, 0, L, H0, ink);
    const wall = mode
      ? "#453458"
      : {
          Lab: "#467b79",
          Arcade: "#654377",
          Museum: "#744839",
          Library: "#52674e",
          Studio: "#4b7492",
          Tower: "#516176",
          House: "#a95f43",
        }[kind] || "#926147";
    for (let i = 0; i < L; i += 14) rect(i, 0, 13, H0, "#ffffff08");
    if (Y > 211) {
      backdrop();
      const base = Y - 144;
      for (let i = 0; i < 20; i++) {
        const w = 44 + 4 * i;
        rect(mid - w - 1, base - 60 + i * 3, 2 * w + 2, 5, ink);
        rect(
          mid - w,
          base - 59 + i * 3,
          2 * w,
          2,
          mode ? "#514466" : "#27716f",
        );
      }
      rect(mid - 120, base, 240, 3, ink);
      circle(mid, base - 30, 19, ink);
      circle(mid, base - 30, 16, gold);
      circle(mid, base - 30, 14, cream);
      rect(mid - 1, base - 41, 2, 13, ink);
      rect(mid, base - 31, 9, 2, ink);
      for (let k = 0; k < 4; k++) {
        const z = (k * Math.PI) / 2;
        circle(mid + Math.cos(z) * 12, base - 30 + Math.sin(z) * 12, 1, ink);
      }
      for (let k = 0; k < 5; k++) {
        const age = mod(clock * 10 + k * 9, 45);
        circle(
          mid + 68 + Math.sin(age / 10) * 6,
          base - 65 - age,
          2 + Math.floor(age / 9),
          "#fffce899",
        );
      }
      stroke(mid + 61, base - 65, 13, 31, "#ac553e");
      stroke(mid + 58, base - 68, 19, 5, "#da845b");
    }
    light(mid, Y - 84, 190, "#fbac6459");
    rect(A - 6, Y - 144, 234, 177, "#633740");
    for (let i = 0; i < 11; i++) {
      rect(A - 5, Y - 142 + i * 13, 232, 12, wall);
    }
    for (let i = 0; i < 9; i++) {
      rect(A - 5, Y - 17 + i * 6, 232, 5, mode ? "#765476" : "#e9b778");
    }
    for (let i = 0; i < 2; i++) {
      let u = A + 9 + i * 159;
      stroke(u, Y - 100, 45, 63, "#543843");
      for (let j = 0; j < 3; j++) {
        for (let h = 0; h < 7; h++) {
          let b = 9 + rnd(j + h + r.id) * 9;
          rect(
            u + 3 + 5.6 * h,
            Y - 80 + j * 20 - b,
            4,
            b,
            [hot, aqua, cream, gold][(j + h) % 4],
          );
        }
        rect(u, Y - 81 + j * 20, 45, 2, ink);
      }
    }
    for (const u of [mid - 87, mid + 87]) {
      rect(u - 1, Y - 144, 2, 32, ink);
      light(u, Y - 104, 29, "#ffc24fbb");
      circle(u, Y - 103, 4, cream);
      rect(u - 6, Y - 110, 13, 5, gold);
    }
    rect(mid - 52, Y - 6, 104, 19, "#8a3c3a");
    rect(mid - 50, Y - 4, 100, 15, "#ffc578");
    rect(mid - 48, Y - 3, 96, 13, "#aa4d36");
    for (let k = -40; k <= 40; k += 10) rect(mid + k, Y + 2, 3, 3, cream);
    stroke(A + 5, Y - 134, 212, 24, ink);
    word(r.name, mid, Y - 118, 12, cream, 197);
    stroke(mid - 50, Y - 96, 100, 39, ink);
    word(kind, mid, Y - 81, 10, gold);
    stroke(mid + 58, Y - 54, 45, 13, ink);
    word("Welcome!", mid + 80, Y - 45, 8, cream, 42);

    if (kind === "Studio" || kind === "Mobile")
      stroke(mid - 5, Y - 54, 10, 19, aqua);
    if (kind === "Workshop" || kind === "Mill") {
      circle(mid, Y - 44, 8, gold);
      circle(mid, Y - 44, 4, ink);
    }
    if (kind === "Clinic") {
      rect(mid - 8, Y - 46, 16, 5, hot);
      rect(mid - 2, Y - 52, 5, 17, hot);
    }
    word(r.language || "Public project", mid, Y - 68, 9, aqua, 93);
    rect(mid - 52, Y - 29, 104, 5, "#632e28");
    for (let h of [-45, 40]) rect(mid + h, Y - 25, 5, 14, ink);
    for (let i of [-1, 1]) {
      let u = mid + 34 * i;
      if (kind === "Arcade") {
        stroke(u - 11, Y - 56, 22, 26, hot);
        rect(u - 9, Y - 53, 18, 14, ink);
        word("1UP", u, Y - 44, 7, gold);
      } else if (kind === "Lab") {
        circle(u, Y - 36, 6, aqua);
        rect(u - 2, Y - 49, 4, 12, aqua);
      } else {
        stroke(u - 12, Y - 52, 24, 17, ink);
        for (let j = 0; j < 4; j++)
          rect(u - 9, Y - 49 + j * 3, 9 + j * 2, 1, aqua);
        rect(u - 2, Y - 35, 4, 6, ink);
      }
    }
    person(mid - 64, Y + 3, shirts[avatar], 1, 0, true);
    person(mid + 52, Y - 9, "#569768", -1, 0);
  }
  let hat = 0,
    pet = 1,
    tone = 0,
    trip = null;
  const tones = ["#f4b479", "#ab6344", "#6c392c", "#f9d7ba"];
  function finishTrip() {
    const target = trip?.target;
    trip = null;
    $("skipTrip").hidden = true;
    if (target) begin(target);
  }
  function travel(target) {
    const from = street[closest()];
    const n = street.indexOf(target);
    if (reduce || target === from) return begin(target);
    begin(from);
    trip = { target, age: 0, air: n < 0 || Math.abs(n - closest()) > 4 };
    if (!trip.air) {
      goal = n * pitch;
      autoEnter = false;
    }
    $("skipTrip").hidden = false;
    $("skipTrip").focus();
    $("streetName").textContent =
      (trip.air ? "Flying to " : "Walking to ") + target.full_name;
  }
  function fly(dt) {
    trip.age += dt;
    const t = Math.min(1, trip.age / 3.2);
    cam += dt * 200;
    backdrop();
    const u = mid + Math.sin((t - 0.5) * Math.PI) * L * 0.24,
      v = floor - 9 - Math.sin(t * Math.PI) * floor * 0.31;
    g.save();
    g.translate(Math.round(u), Math.round(v));
    for (let side of [-1, 1]) rect(20 * side, -62, 2, 53, ink);
    circle(0, -77, 31, ink);
    circle(0, -77, 29, hot);
    for (let j = -28; j <= 28; j++) {
      const wide = Math.round(Math.sqrt(1 - (j * j) / 841) * 17);
      rect(-wide, -77 + j, 2 * wide, 1, cream);
      rect(-wide * 0.4, -77 + j, wide * 0.8, 1, gold);
    }
    stroke(-10, -50, 20, 5, "#954323");
    person(6, -6, shirts[avatar], 1, 0, true);
    stroke(-22, -12, 44, 14, "#ae542e");
    rect(-24, -13, 48, 4, gold);
    for (let i = -19; i < 22; i += 6) rect(i, -8, 2, 9, "#e4954d");
    g.restore();
    if (t >= 1) finishTrip();
  }
  $("skipTrip").onclick = finishTrip;
  function draw(dt) {
    let ratio = Math.min(
      innerWidth / (innerHeight > innerWidth * 1.45 ? 244 : 274),
      innerHeight / 250,
      3.5,
    );
    let w = Math.round(innerWidth / ratio),
      h = Math.round(innerHeight / ratio);
    if (lane.width !== w || lane.height !== h) {
      lane.width = w;
      lane.height = h;
    }
    L = w;
    H0 = h;
    mid = Math.round(w / 2);
    floor = Math.round(h * 0.72);
    if ($("modal").open || $("saveSheet").open) dt = 0;
    if (film) {
      floor = Math.min(
        floor,
        Math.max(135, H0 - ($("cinema").offsetHeight + 25) / ratio),
      );
      return cinema(dt);
    }
    if (!reduce) clock += dt;
    if (trip?.air) return fly(dt);
    if (room) {
      inside(room);
      return;
    }
    let move = Number(keys.has(1)) - Number(keys.has(-1)),
      dist = 0;
    if (move) {
      goal = null;
      autoEnter = false;
      dist = move * dt * (ride ? 190 : 102);
    } else if (goal !== null) {
      dist = clamp(goal - x, -dt * 170, dt * 170);
      if (reduce && dt) dist = goal - x;
    }
    let was = x;
    x = clamp(x + dist, -65, (street.length - 1) * pitch + 65);
    if (was !== x) {
      dir = Math.sign(x - was);
      steps += Math.abs(x - was) * 0.21;
    }
    cam += (x - cam) * (reduce ? 1 : Math.min(1, dt * 10));
    if (goal !== null && Math.abs(goal - x) < 0.2) {
      goal = null;
      if (trip) return finishTrip();
      if (autoEnter) {
        autoEnter = false;
        enter();
        return;
      }
    }
    backdrop();
    catSpot = null;
    let start = Math.max(0, Math.floor((cam - mid) / pitch)),
      end = Math.min(street.length - 1, Math.ceil((cam + mid) / pitch));
    for (let i = start; i <= end; i++) facade(street[i], mid + i * pitch - cam);
    for (let i = start; i <= end; i++) {
      let f = mod(clock * 11 + i * 71, pitch * 2),
        offset = f < pitch ? f : pitch * 2 - f;
      if (i % 2 === 0)
        person(
          mid + i * pitch - cam - 90 + offset,
          floor - 21,
          shirts[(i + 1) % 4],
          f < pitch ? 1 : -1,
          clock * 5,
        );
    }
    if (resting > 6 && !reduce && !trip && !pose) {
      const bx = mid + x - cam;
      for (let n = 0; n < 3; n++)
        stroke(bx - 17, floor - 22 + n * 5, 34, 4, "#ac5c37");
      for (let n of [-12, 12]) rect(bx + n, floor - 9, 3, 5, ink);
    }
    person(
      mid + x - cam,
      floor - 6,
      shirts[avatar],
      dir,
      was === x || reduce ? 0 : steps,
      true,
    );
    resting = was === x ? resting + dt : 0;
    if (was !== x && Math.abs(x - closest() * pitch) < 30)
      bird = Math.min(1, bird + dt * 2);
    else bird = Math.max(0, bird - dt);
    for (let k = 0; k < 3; k++) {
      let u = mid + closest() * pitch - cam + 48 + k * 9 + bird * 45,
        v = floor - 16 - 85 * bird - k * 3;
      rect(u, v, 5, 2, ink);
      rect(u - 1, v - 1 - Math.round(Math.sin(clock * 12)), 3, 1, ink);
    }
    if (resting > 6 && !reduce)
      word("z z", mid + x - cam + 14, floor - 42 + Math.sin(clock), 9, ink);
    tram();
    for (let j = 0; j < 5; j++) {
      let u = mod(clock * 13 + 29 * j, L + 120) - 60;
      rect(u, floor - 60 + Math.sin(j) * 5, 2, 1, gold);
    }
    if (weather)
      for (let i = 0; i < 190; i++)
        rect(
          rnd(i) * L,
          mod(clock * (weather === 1 ? 140 : 19) + i * 37, H0),
          1,
          weather === 1 ? 5 : 2,
          "#ffffff99",
        );
    let i = closest(),
      r = street[i],
      id = r.full_name;
    if (!trip && previous !== id) {
      const strip = $("strip").getContext("2d");
      strip.clearRect(0, 0, 180, 16);
      const total = Math.min(30, street.length);
      for (let b = 0; b < total; b++) {
        const target =
          street[
            Math.round((b * (street.length - 1)) / Math.max(1, total - 1))
          ];
        const h = 4 + Math.min(9, Math.log2((target.size || 0) + 1) * 0.6);
        strip.fillStyle = diary.stamps.includes(target.full_name)
          ? aqua
          : cream;
        strip.fillRect(
          2 + (176 * b) / total,
          16 - h,
          Math.min(10, 176 / total - 1),
          h,
        );
      }
      strip.fillStyle = gold;
      strip.fillRect(2 + (176 * i) / Math.max(1, street.length - 1), 0, 3, 16);
      previous = id;
      $("mini").value = i;
      $("miniName").textContent =
        building(r) +
        (r.language ? " · " + r.language : "") +
        "  /  " +
        (i + 1) +
        " of " +
        street.length;
      $("streetName").textContent = r.owner.login + " / " + r.name;
      $("door").textContent = "Enter " + building(r);
    }
  }
  function closest() {
    return clamp(Math.round(x / pitch), 0, street.length - 1);
  }
  let itinerary = [],
    index = 0;
  function visitStop(i) {
    const list = itinerary;
    begin(list[i].repo);
    itinerary = list;
    index = i;
    enter();
  }
  let ride = false,
    film = null,
    music = null,
    tune = null,
    soundFX = false,
    audioFX = null,
    pose = 0,
    heart = 0,
    resting = 0,
    bird = 0,
    catSpot = null;
  const hiddenCat = () =>
    street[(new Date().getUTCDate() + street[0].id) % street.length];
  function ping(hz = 660) {
    if (!soundFX || !audioFX) return;
    const o = audioFX.createOscillator(),
      a = audioFX.createGain();
    o.frequency.value = hz;
    a.gain.value = 0.05;
    a.gain.exponentialRampToValueAtTime(0.001, audioFX.currentTime + 0.28);
    o.connect(a).connect(audioFX.destination);
    o.start();
    o.stop(audioFX.currentTime + 0.3);
  }
  function toggleMusic() {
    if (music) {
      clearInterval(tune);
      music.close();
      music = null;
    } else {
      music = new AudioContext();
      let n = 0;
      tune = setInterval(() => {
        if (document.hidden || film?.paused) return;
        const o = music.createOscillator(),
          a = music.createGain();
        o.frequency.value = [
          262, 330, 392, 494, 440, 392, 330, 294, 220, 330, 392, 523, 494, 392,
          330, 294,
        ][n++ % 16];
        a.gain.value = 0.035;
        a.gain.exponentialRampToValueAtTime(0.0001, music.currentTime + 1);
        o.connect(a).connect(music.destination);
        o.start();
        o.stop(music.currentTime + 1);
      }, 390);
    }
    $("score").textContent = music ? "Music on" : "Music off";
  }
  function renderTrain(u, y) {
    for (let j = 0; j < 3; j++) {
      let a = u - j * 79;
      stroke(a, y, 75, 33, j === 0 ? "#b74138" : "#217981");
      rect(a, y + 21, 75, 5, gold);
      for (let k = 0; k < 4; k++) stroke(a + 4 + 17 * k, y + 4, 13, 14, cream);
      for (let k of [11, 61]) {
        circle(a + k, y + 35, 6, ink);
        circle(a + k, y + 35, 2, cream);
      }
    }
  }
  const sceneNames = {
    arrival: "Arrival",
    visit: "Project stop",
    growth: "City history",
    end: "Last stop",
  };
  let detour = null;
  $("previewTour").onclick = async () => {
    await load("octocat");
    if (
      profiles.length === 1 &&
      profiles[0].name.toLowerCase() === "octocat" &&
      all.length &&
      !$("modal").open
    )
      launch(all);
  };
  $("routeMenu").onclick = () => {
    const f = film;
    show('<h2>Choose a stop</h2><div id="stops"></div>');
    f.chapters.forEach((c, i) => {
      const row = document.createElement("button");
      row.innerHTML =
        "<span>" +
        String(i + 1).padStart(2, "0") +
        "</span><strong>" +
        esc(c.title) +
        "</strong><small>" +
        sceneNames[c.kind] +
        "</small>";
      if (i === f.i) row.setAttribute("aria-current", "step");
      row.onclick = () => {
        $("modal").close();
        chapter(i);
        $("advance").focus();
      };
      $("stops").append(row);
    });
    $("stops").querySelector("[aria-current]").focus();
  };
  function launch(scope) {
    if (!scope.length) return;
    const chapters = makeChapters(scope);
    begin(scope[0]);
    film = {
      counts: scope.reduce(
        (map, r) => map.set(r.owner.login, (map.get(r.owner.login) || 0) + 1),
        new Map(),
      ),
      musicWasOn: !!music,
      scope,
      chapters,
      i: 0,
      elapsed: 0,
      paused: reduce,
      old: mode,
    };
    $("street").classList.add("showing");
    $("cinema").hidden = false;
    $("pace").value = "1";
    $("hold").disabled = reduce;
    $("hold").textContent = reduce ? "Manual" : "Pause";
    $("score").textContent = music ? "Music on" : "Music off";
    chapter(0);
    $("advance").focus();
  }
  function chapter(i) {
    const f = film;
    f.i = clamp(i, 0, f.chapters.length - 1);
    f.elapsed = f.paused
      ? f.chapters[f.i].seconds *
        (f.chapters[f.i].kind === "visit" ? 0.34 : 0.85)
      : 0;
    const c = f.chapters[f.i];
    $("sceneKind").textContent =
      sceneNames[c.kind] +
      (c.kind === "visit" ? "  /  " + c.repo.owner.login : "");
    $("sceneTitle").textContent = c.title;
    $("routeMenu").textContent =
      "Stops " + (f.i + 1) + " / " + f.chapters.length + " ▾";
    $("subtitle").textContent = c.line;
    $("subtitle").scrollTop = 0;
    if (f.paused && !reduce) $("hold").textContent = "Resume";
    if (f.i > 0 && !reduce && !f.paused) {
      const frame = document.createElement("canvas");
      frame.width = lane.width;
      frame.height = lane.height;
      frame.getContext("2d").drawImage(lane, 0, 0);
      f.transition = frame;
    } else f.transition = null;
    $("rewind").disabled = !f.i;
    $("advance").textContent = c.kind === "end" ? "Explore" : "Next";
    $("openStop").hidden = c.kind !== "visit" || !!f.record;
    $("souvenir").hidden = c.kind !== "end";
    $("filmSave").hidden =
      c.kind !== "end" ||
      reduce ||
      !window.MediaRecorder ||
      !lane.captureStream ||
      !!f.record;
    $("filmSeek").setAttribute("aria-valuetext", c.title);
    $("filmSeek").max = f.chapters.length - 1;
    $("filmSeek").value = f.i;
    ping(440 + f.i * 45);
  }
  function leaveFilm(enterNow = false) {
    const f = film,
      r = f.chapters[f.i].repo;
    if (f.record) stopRecording(f);
    if (music && !f.musicWasOn) toggleMusic();
    mode = f.old;
    film = null;
    $("street").classList.remove("showing");
    $("cinema").hidden = true;
    if (enterNow) {
      detour = f;
      begin(r, true);
    } else begin(r);
  }
  function stopRecording(f) {
    const rec = f.record;
    f.record = null;
    if (rec?.state === "recording") rec.stop();
  }
  $("filmSave").onclick = () => {
    const f = film,
      parts = [];
    try {
      const out = document.createElement("canvas");
      out.width = 1280;
      out.height = 720;
      const stream = out.captureStream(30),
        rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (parts.length)
          download(
            new Blob(parts, { type: rec.mimeType }),
            "city-tour." + (rec.mimeType.includes("mp4") ? "mp4" : "webm"),
          );
      };
      f.out = out;
      f.record = rec;
      rec.start();
      f.paused = false;
      $("hold").textContent = "Pause";
      $("pace").value = 1;
      chapter(0);
    } catch {
      $("filmSave").textContent = "Recording unavailable";
    }
  };
  $("advance").onclick = () =>
    film.i === film.chapters.length - 1 ? leaveFilm() : chapter(film.i + 1);
  $("rewind").onclick = () => chapter(film.i - 1);
  $("filmSeek").oninput = (e) => chapter(+e.target.value);
  $("cut").onclick = () => leaveFilm();
  $("openStop").onclick = () => {
    film.speed = $("pace").value;
    leaveFilm(true);
  };
  $("score").onclick = toggleMusic;
  $("hold").onclick = () => {
    if (film.paused && film.elapsed >= film.chapters[film.i].seconds)
      chapter(0);
    film.paused = !film.paused;
    $("hold").textContent = film.paused ? "Resume" : "Pause";
  };
  $("souvenir").onclick = () => postcard(film.scope);
  function cinema(dt) {
    const f = film,
      c = f.chapters[f.i],
      advance =
        !f.paused && !document.hidden ? dt * Number($("pace").value) : 0;
    f.elapsed += advance;
    clock += advance;
    let caption = c.line;
    const view = c.batch || f.scope;
    const p = reduce ? 1 : Math.min(1, f.elapsed / c.seconds),
      ease = p * p * (3 - 2 * p),
      r = c.repo;
    mode = c.kind === "end" ? 1 : 0;
    cam = f.i * 200 + ease * 120;
    backdrop();
    const y = floor - 8;
    if (c.kind === "arrival") {
      facade(r, mid + 90);
      stroke(mid - 102, y - 90, 95, 19, ink);
      word(r.owner.login.toUpperCase(), mid - 55, y - 77, 10, cream, 87);
      for (const side of [-96, -14]) rect(mid + side, y - 70, 3, 67, ink);
      const a = clamp(ease * 1.7, 0, 1);
      renderTrain(-80 + (mid + 36) * a, y - 44);
      if (a === 1)
        person(
          mid - 20 + 60 * clamp((p - 0.65) / 0.35, 0, 1),
          y,
          shirts[avatar],
          1,
          p * 36,
          true,
        );
    } else if (c.kind === "visit") {
      const walk = Math.min(1, p / 0.43),
        q = walk * walk * (3 - 2 * walk);
      if (p < 0.51 || reduce) {
        g.save();
        const zoomIn = 1 + Math.pow(Math.max(0, (p - 0.37) / 0.14), 2) * 0.52;
        if (!reduce) {
          g.translate(mid, y);
          g.scale(zoomIn, zoomIn);
          g.translate(-mid, -y);
        }
        const u = mid + (1 - q) * 120;
        facade(r, u);
        person(
          mid - 72 + 72 * q,
          y,
          shirts[avatar],
          1,
          walk < 1 ? p * 66 : 0,
          true,
        );
        if (walk === 1) light(mid, y - 43, 27, "#ffe88ca0");
        g.restore();
      } else {
        inside(r);
        caption = c.insideLine;
      }
      if (reduce) caption = c.line + " " + c.insideLine;
      if (!reduce && Math.abs(p - 0.51) < 0.045) {
        g.save();
        g.globalAlpha = 1 - Math.abs(p - 0.51) / 0.045;
        rect(0, 0, L, H0, ink);
        g.restore();
      }
      if ($("subtitle").textContent !== caption) {
        $("subtitle").textContent = caption;
        $("subtitle").scrollTop = 0;
      }
    } else {
      const count = Math.min(13, view.length),
        scale = Math.min(0.7, (L - 18) / (count * 157)),
        built = c.kind === "end" ? 1 : p;
      for (let i = 0; i < count; i++) {
        let v = clamp(built * count - i, 0, 1);
        if (!v) continue;
        g.save();
        g.translate(mid + (i - (count - 1) / 2) * 157 * scale, y - 9);
        g.scale(scale, scale * v);
        g.translate(0, -(floor - 31));
        facade(
          view[Math.round((i * (view.length - 1)) / Math.max(1, count - 1))],
          0,
        );
        g.restore();
      }
      person(
        mid - 44 + ease * 60,
        y,
        shirts[avatar],
        1,
        c.kind === "end" ? 0 : p * 40,
        true,
      );
      if (c.kind === "end") {
        for (let k = 0; k < 3; k++) {
          const bx = mid - 72 + k * 79,
            by = floor * (0.22 + k * 0.052);
          const age = reduce ? 0.6 : mod(p * 1.55 + k * 0.23, 1);
          for (let j = 0; j < 12; j++) {
            const theta = (Math.PI * 2 * j) / 12;
            rect(
              bx + Math.cos(theta) * age * 24,
              by + Math.sin(theta) * age * 24 + age * age * 10,
              2,
              2,
              [gold, aqua, hot][k],
            );
          }
        }
        for (let j = 0; j < 26; j++)
          circle(
            mod(j * 53, L),
            floor * 0.28 + 18 * Math.sin(j + clock),
            1,
            j % 2 ? cream : gold,
          );
      } else
        word(
          day(view[Math.floor(p * (view.length - 1))]),
          mid,
          floor * 0.26,
          11,
          ink,
        );
    }
    if (f.transition) {
      const progress = Math.min(1, f.elapsed / 0.55);
      if (progress === 1) f.transition = null;
      else {
        g.save();
        g.globalAlpha = 1 - progress * progress;
        g.drawImage(f.transition, -Math.round(progress * L * 0.13), 0, L, H0);
        g.restore();
      }
    }
    if (f.record) {
      const out = f.out,
        b = out.getContext("2d"),
        z = Math.min(1280 / L, 604 / H0);
      b.fillStyle = ink;
      b.fillRect(0, 0, 1280, 720);
      b.imageSmoothingEnabled = false;
      b.drawImage(lane, (1280 - L * z) / 2, 0, L * z, H0 * z);
      b.fillStyle = cream;
      b.font = "bold 27px monospace";
      b.textAlign = "center";
      b.fillText(c.title, 640, 638, 1200);
      b.font = "23px sans-serif";
      b.fillText(caption, 640, 682, 1200);
    }
    if (p >= 1 && !reduce && !f.paused) {
      if (f.i < f.chapters.length - 1) chapter(f.i + 1);
      else {
        if (f.record) stopRecording(f);
        f.paused = true;
        $("hold").textContent = "Replay";
        $("filmSave").hidden = !window.MediaRecorder || !lane.captureStream;
      }
    }
  }
  const diaryKey = "city-diary-v1";
  let diary = { day: "", stamps: [], cats: [], liked: false },
    remember = false;
  try {
    const old = JSON.parse(localStorage.getItem(diaryKey));
    if (
      old &&
      Array.isArray(old.today) &&
      Array.isArray(old.stamps) &&
      Array.isArray(old.cats)
    ) {
      diary = old;
      remember = true;
    }
  } catch {}
  function persist() {
    try {
      if (remember) localStorage.setItem(diaryKey, JSON.stringify(diary));
      else localStorage.removeItem(diaryKey);
    } catch {
      remember = false;
      tip("Local saving unavailable");
    }
  }
  function daily() {
    const today = new Date().toISOString().slice(0, 10);
    if (diary.day !== today) {
      diary.day = today;
      diary.today = [];
      diary.cats = [];
      diary.liked = false;
    }
  }
  function stamp(r) {
    daily();
    for (let a of [diary.stamps, diary.today])
      if (!a.includes(r.full_name)) a.push(r.full_name);
    if (remember) persist();
    ping(520);
  }
  function cat() {
    daily();
    diary.liked = true;
    if (remember) persist();
    heart = clock + 2;
    ping(880);
  }
  function foundCat() {
    daily();
    const id = hiddenCat().full_name;
    if (!diary.cats.includes(id)) diary.cats.push(id);
    if (remember) persist();
    heart = clock + 2;
    ping(940);
    tip("Rooftop cat found! Open Journal for your reward.");
  }
  function postcard(scope) {
    const out = document.createElement("canvas");
    out.width = 1200;
    out.height = 900;
    const b = out.getContext("2d");
    b.fillStyle = cream;
    b.fillRect(0, 0, 1200, 900);
    b.imageSmoothingEnabled = false;
    const z = Math.min(1140 / L, 680 / H0);
    b.fillStyle = ink;
    b.fillRect(30, 30, 1140, 680);
    b.drawImage(lane, (1200 - L * z) / 2, 370 - (H0 * z) / 2, L * z, H0 * z);
    b.textAlign = "center";
    b.font = "bold 40px monospace";
    b.fillText(
      "Greetings from " +
        [...new Set(scope.map((r) => r.owner.login))].join(" + "),
      600,
      785,
      1100,
    );
    b.font = "26px monospace";
    b.fillText(
      "GitHub City   •   " +
        scope.length +
        " projects in view   •   " +
        new Date().toISOString().slice(0, 10),
      600,
      843,
    );
    out.toBlob((blob) => download(blob, "city-postcard.png"));
  }
  function readme() {
    const svg = skyline(street, shirts);
    download(new Blob([svg], { type: "image/svg+xml" }), "city.svg");
    if ($("embedHelp")) $("embedHelp").hidden = false;
  }
  function journal() {
    keys.clear();
    daily();
    const here = street[closest()],
      logged = all.filter((r) => diary.today.includes(r.full_name));
    const checks = [
      ["Enter " + street[0].name, diary.today.includes(street[0].full_name)],
      [
        "Find the sleeping cat on " + hiddenCat().name,
        diary.cats.includes(hiddenCat().full_name),
      ],
      ["Pet your companion", diary.liked],
    ];
    if (new Set(all.map((r) => r.language).filter(Boolean)).size >= 3)
      checks.push([
        "Visit three languages",
        new Set(logged.map((r) => r.language).filter(Boolean)).size >= 3,
      ]);
    if (all.some((r) => r.archived))
      checks.push(["Visit an archive", logged.some((r) => r.archived)]);
    if (profiles.length > 1)
      checks.push([
        "Visit two cities",
        new Set(logged.map((r) => r.owner.login)).size >= 2,
      ]);
    const stars = checks.filter((a) => a[1]).length;
    const recent = street
      .filter((r) => r.pushed_at)
      .sort((a, b) => b.pushed_at.localeCompare(a.pushed_at))
      .slice(0, 6);
    let targets = [];
    function route(r, why) {
      return (
        '<button data-dest="' +
        (targets.push(r) - 1) +
        '">' +
        esc(why + " · " + r.name) +
        "</button>"
      );
    }
    show(
      "<h2>" +
        esc(here.owner.login) +
        " / Journal</h2><section class=journalIntro><p>" +
        street.filter((r) => diary.stamps.includes(r.full_name)).length +
        " of " +
        street.length +
        " buildings visited</p><progress aria-label='Street visits' max='" +
        street.length +
        "' value='" +
        street.filter((r) => diary.stamps.includes(r.full_name)).length +
        "'></progress>" +
        '<div class="journalFiles"><button id="journalSave">Journal · TXT</button><button id="cardSave">Postcard · PNG</button><button id="readme">Skyline · SVG</button></div><p>Choose a file to preview, download or share. The journal includes project links, stamps and daily discoveries.</p><p hidden id="embedHelp">Upload city.svg beside your README and paste <code>![My GitHub City](./city.svg)</code>.</p></section><div class="extras"><button id="shoot">Photo booth</button><button id="pat" ' +
        (!pet ? "disabled" : "") +
        '>Pet cat</button><button id="oldTour">Read highlights</button><button id="time">Time machine</button></div>' +
        "<details open><summary>Daily discoveries · " +
        stars +
        " / " +
        checks.length +
        "</summary><p>Resets at midnight UTC. Find a rooftop cat to unlock a scarf. Visit three buildings to unlock a gold backpack and bicycle.</p>" +
        checks
          .map(([q, b]) => "<div>" + (b ? "✓ " : "○ ") + esc(q) + "</div>")
          .join("") +
        route(hiddenCat(), "Go to the rooftop cat") +
        (here === hiddenCat()
          ? '<button id="collect">Greet rooftop cat</button>'
          : "") +
        "</details>" +
        "<details><summary>City museum</summary>" +
        cityTrail(street)
          .map((s) => route(s.repo, s.why.join(" / ")))
          .join("") +
        street
          .filter((r) => r.archived)
          .map((r) => route(r, "Archive"))
          .join("") +
        "</details>" +
        "<details><summary>Street news · latest pushes</summary>" +
        (recent.map((r) => route(r, r.pushed_at.slice(0, 10))).join("") ||
          "No push dates available.") +
        "</details>" +
        "<details><summary>Passport · " +
        diary.stamps.length +
        "</summary><button id=openPassport>Visit stamped projects</button><p>" +
        diary.stamps.map(esc).join(" · ") +
        '</p><label><input type="checkbox" id="remember" ' +
        (remember ? "checked" : "") +
        '> Remember visits and quests on this device</label><button id="wipe">Reset progress</button></details>' +
        '<details><summary>Display and sound</summary><button id="full">Full screen</button><button id="large">Toggle large text</button><button id="jmusic">' +
        (music ? "Music off" : "Play music") +
        '</button><button id="effects">Effects ' +
        (soundFX ? "on" : "off") +
        '</button><label>Weather <select id="skyChoice"><option>Clear</option><option>Rain</option><option>Snow</option></select></label></details>',
    );
    $("content")
      .querySelectorAll("[data-dest]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            $("modal").close();
            travel(targets[+b.dataset.dest]);
          }),
      );
    $("skyChoice").selectedIndex = weather;
    $("skyChoice").onchange = (e) => {
      weather = e.target.selectedIndex;
      $("weather").value = weather;
    };
    $("full").onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        $("full").textContent = "Full screen unavailable";
      }
    };
    $("large").onclick = () => document.body.classList.toggle("bigger");
    $("jmusic").onclick = (e) => {
      toggleMusic();
      e.target.textContent = music ? "Music off" : "Play music";
    };
    $("effects").onclick = (e) => {
      soundFX = !soundFX;
      if (soundFX) audioFX ??= new AudioContext();
      ping();
      e.target.textContent = "Effects " + (soundFX ? "on" : "off");
    };
    $("remember").onchange = (e) => {
      remember = e.target.checked;
      persist();
      e.target.checked = remember;
    };
    $("wipe").onclick = (e) => {
      if (e.target.textContent === "Reset progress") {
        e.target.textContent = "Confirm reset";
        return;
      }
      ride = false;
      visits.clear();
      diary = { day: "", stamps: [], cats: [], liked: false };
      remember = false;
      persist();
      journal();
    };
    $("readme").onclick = readme;
    if ($("openPassport"))
      $("openPassport").onclick = () => {
        $("modal").close();
        directory(true);
      };
    $("journalSave").onclick = () =>
      download(
        new Blob(
          [
            journalText(
              street,
              diary.stamps,
              checks,
              cityTrail(street),
              diary.day,
            ),
          ],
          { type: "text/plain;charset=utf-8" },
        ),
        here.owner.login + "-journal.txt",
      );
    $("cardSave").onclick = () => postcard(street);
    $("shoot").onclick = () => {
      $("modal").close();
      $("street").classList.add("photo");
      $("booth").hidden = false;
      $("pose").focus();
    };
    $("pat").onclick = () => {
      $("modal").close();
      cat();
    };
    if ($("collect"))
      $("collect").onclick = () => {
        $("modal").close();
        foundCat();
      };
    $("time").onclick = () => {
      $("modal").close();
      exit();
      $("clock").focus();
      tip("Move the date slider to reveal projects in creation order.");
    };
    $("oldTour").onclick = () => {
      $("modal").close();
      itinerary = cityTrail(street);
      if (itinerary.length) visitStop(0);
    };
  }
  $("journal").onclick = journal;
  $("pose").onclick = () => (pose = (pose + 1) % 3);
  $("capture").onclick = () => postcard(street);
  $("backPhoto").onclick = () => {
    pose = 0;
    $("street").classList.remove("photo");
    $("booth").hidden = true;
    lane.focus();
  };
  $("mini").onchange = (e) => travel(street[+e.target.value]);
  $("mini").oninput = (e) =>
    ($("miniName").textContent =
      street[+e.target.value].name +
      " · " +
      Math.abs(+e.target.value - closest()) +
      " doors away");
  let rosterText = "";
  $("group").onclick = () => {
    show(
      '<h2>Team or class trip</h2><p>Paste public GitHub usernames, separated by commas or spaces. Choose a group of up to five cities to load together. Larger classes can explore one group at a time. GitHub limits may apply.</p><textarea id="roster" aria-label="Usernames" rows="4" style="width:100%"></textarea><button id="split">Make groups</button><div id="groups"></div>',
    );
    $("roster").value = rosterText;
    $("split").onclick = () => {
      rosterText = $("roster").value;
      const names = [
        ...new Set(
          $("roster")
            .value.trim()
            .split(/[ ,\n\t]+/)
            .filter(Boolean),
        ),
      ];
      $("groups").replaceChildren();
      if (!names.length) {
        $("groups").textContent = "Enter at least one username.";
        return;
      }
      for (let i = 0; i < names.length; i += 5) {
        const b = document.createElement("button"),
          batch = names.slice(i, i + 5);
        b.textContent = "Visit " + batch.join(", ");
        b.onclick = () => {
          $("modal").close();
          load(batch.join(","));
        };
        $("groups").append(b);
      }
    };
  };

  window.runCityTour = launch;
  $("trailStart").onclick = () => launch(street);
  function begin(r, direct = false) {
    itinerary = [];
    $("trailStart").hidden = false;
    if (!r) return tip("Choose a date with visible projects first.");
    stop();
    tip("");
    keys.clear();
    if (!active) {
      prevFocus = document.activeElement;
      history.replaceState(
        null,
        "",
        "#walk/" + profiles.map((p) => p.name).join(","),
      );
    }
    active = true;
    room = null;
    window.roomProject = null;
    goal = null;
    previous = "";
    autoEnter = false;
    street = all
      .slice(0, +$("clock").value)
      .filter((p) => p.owner.login === r.owner.login);
    if (!street.includes(r)) street.push(r);
    x = cam = street.indexOf(r) * pitch;
    dir = 1;
    $("street").hidden = false;
    $("streetName").hidden = false;
    $("walkBar").hidden = false;
    $("walkHelp").hidden = false;
    $("roomCard").hidden = true;
    $("lights").textContent = mode ? "Day" : "Night";
    lane.focus({ preventScroll: true });
    daily();
    $("mini").max = street.length - 1;
    $("mini").disabled = street.length < 2;
    resting = 0;
    if (direct) enter();
  }
  function exit() {
    trip = null;
    $("skipTrip").hidden = true;
    history.replaceState(null, "", "#" + profiles.map((p) => p.name).join(","));
    itinerary = [];
    active = false;
    keys.clear();
    room = null;
    window.roomProject = null;
    $("street").hidden = true;
    if (window.roam?.current) {
      window.roam.returning();
      return;
    }
    if (prevFocus?.isConnected && prevFocus !== document.body)
      prevFocus.focus({ preventScroll: true });
    else $("walk").focus();
  }
  function enter() {
    let r = street[closest()];
    $("trailStart").hidden = true;
    room = r;
    window.roomProject = r;
    keys.clear();
    goal = null;
    visits.set(r.full_name, r);
    stamp(r);
    $("walkBar").hidden = $("walkHelp").hidden = $("streetName").hidden = true;
    let card = $("roomCard");
    card.hidden = false;
    card.innerHTML =
      "<strong>" +
      esc(r.full_name) +
      "</strong><p>" +
      esc(r.description || "No description supplied by the owner.") +
      "</p><small>" +
      esc(r.language || "Language unavailable") +
      " · Created " +
      day(r) +
      " · " +
      r.stargazers_count +
      ' stars</small><div class="row wrap"><button id="outside">Back to street</button><button id="filesHere">Files</button><a target="_blank" rel="noopener noreferrer" href="' +
      githubLink(r.html_url) +
      '">GitHub ↗</a></div>';
    if (window.roam?.current) {
      $("outside").textContent = "Back to city";
      $("outside").onclick = exit;
    } else $("outside").onclick = () => begin(r);
    if (detour) {
      const saved = detour;
      detour = null;
      const resume = document.createElement("button");
      resume.className = "resumeTrip";
      resume.textContent = "Continue tour →";
      resume.onclick = () => {
        launch(saved.scope);
        film.paused = saved.paused;
        $("pace").value = saved.speed || "1";
        chapter(saved.i + 1);
        $("advance").focus();
      };
      $("outside").before(resume);
    }
    $("filesHere").onclick = () => land(r);
    if (itinerary.length) {
      const last = index === itinerary.length - 1;
      card.insertAdjacentHTML(
        "afterbegin",
        '<div class="ticket" role="status"><span>Street tour · ' +
          (index + 1) +
          " of " +
          itinerary.length +
          "</span>" +
          itinerary[index].why.map((x) => "<b>" + esc(x) + "</b>").join("") +
          "</div>",
      );
      $("outside").textContent = "Leave tour";
      $("outside").insertAdjacentHTML(
        "beforebegin",
        '<button id="nextStop">' +
          (last ? "Finish tour ✓" : "Next stop →") +
          "</button>",
      );
      $("nextStop").onclick = () => (last ? begin(r) : visitStop(index + 1));
      if (index) {
        $("nextStop").insertAdjacentHTML(
          "afterend",
          '<button id="priorStop">Previous</button>',
        );
        $("priorStop").onclick = () => visitStop(index - 1);
      }
      card.setAttribute("aria-label", itinerary[index].why.join(". "));
    } else {
      card.setAttribute("aria-label", "Inside project");
    }
    const artifact = document.createElement("button");
    artifact.textContent = "Ask the keeper";
    artifact.onclick = () =>
      show(
        "<h2>" +
          esc(building(r)) +
          " keeper</h2><p>Welcome to " +
          esc(r.name) +
          ". " +
          esc(r.description || "The owner has not added a description.") +
          "</p><p>" +
          esc(
            r.fork
              ? "This project is a fork, a copy of another repository."
              : r.archived
                ? "Its owner has archived this project."
                : "This project was created on " + day(r) + ".",
          ) +
          "</p><p>" +
          esc(
            r.pushed_at
              ? "Latest public push on " + r.pushed_at.slice(0, 10) + "."
              : "No push date available.",
          ) +
          "</p>",
      );
    $("filesHere").after(artifact);
    const action =
      card.querySelector(".resumeTrip") || $("nextStop") || $("outside");
    action.focus({ preventScroll: true });
    card.scrollTop = 0;
  }
  function approach(i) {
    goal = clamp(i, 0, street.length - 1) * pitch;
    autoEnter = true;
  }
  function directory(pass) {
    keys.clear();
    let list = all
      .slice(0, +$("clock").value)
      .filter((r) => !pass || diary.stamps.includes(r.full_name));
    show(
      "<h2>" +
        (pass ? "Your passport" : "Travel") +
        "</h2><p>" +
        (pass
          ? list.length +
            " visited in this view. Use Journal to save or reset progress."
          : "Choose a project or city. Walk up to four doors or ride a balloon farther away.") +
        '</p><div id="dest"></div>',
    );
    let dest = $("dest");
    if (!pass) {
      for (let p of profiles) {
        let i = list.findIndex((r) => r.owner.login === p.name);
        dest.insertAdjacentHTML(
          "beforeend",
          '<button data-to="' +
            i +
            '" ' +
            (i < 0 ? "disabled" : "") +
            ">" +
            esc(p.name) +
            "</button> ",
        );
      }
      dest.insertAdjacentHTML(
        "beforeend",
        '<button id="changeCity">Edit profiles</button><p><input aria-label="Find a project" id="route" placeholder="Find a project"></p>',
      );
      $("changeCity").onclick = () => {
        $("modal").close();
        exit();
        $("add").click();
      };
    }
    dest.insertAdjacentHTML("beforeend", '<div id="routes"></div>');
    function items(q) {
      $("routes").innerHTML =
        list
          .map((r, i) =>
            r.full_name.toLowerCase().includes(q)
              ? '<button class=item data-to="' +
                i +
                '">' +
                (diary.stamps.includes(r.full_name) ? "✓ " : "") +
                esc(r.full_name) +
                " · " +
                building(r) +
                "</button>"
              : "",
          )
          .join("") ||
        (pass
          ? "Enter a building to collect a stamp."
          : "No matching projects");
    }
    items("");
    if (!pass) $("route").oninput = (e) => items(e.target.value.toLowerCase());
    dest.onclick = (e) => {
      let i = e.target.dataset.to;
      if (i !== undefined && list[i]) {
        $("modal").close();
        travel(list[i]);
      }
    };
  }
  window.streetTick = (dt) => {
    if (active) draw(dt);
    return active;
  };
  window.worldSprite = (ctx, facing, stride) => {
    const old = g;
    try {
      g = ctx;
      person(0, 0, shirts[avatar], facing, stride, true);
    } finally {
      g = old;
    }
  };
  window.visitStreet = begin;
  $("walk").onclick = () =>
    begin(selected || all.slice(0, +$("clock").value)[0]);
  $("tryWalk").onclick = async () => {
    await load("octocat");
    if (profiles.length === 1 && profiles[0].name.toLowerCase() === "octocat")
      begin(all[0]);
  };
  $("leaveStreet").onclick = exit;
  $("door").onclick = () => approach(closest());
  $("lights").onclick = () => {
    mode = 1 - mode;
    $("lights").textContent = mode ? "Day" : "Night";
  };
  $("station").onclick = () => directory(false);
  $("stamps").onclick = () => directory(true);
  $("settings").onclick = () => {
    keys.clear();
    show(
      '<h2>Change avatar</h2><canvas id="portrait" width="76" height="49" aria-label="Avatar preview"></canvas><div id="wardrobe"></div><p><button class="go" id="doneLook">Done</button> <button id="still">' +
        (reduce ? "Resume motion" : "Pause motion") +
        '</button> <button id="snap">Save scene</button></p>',
    );
    function preview() {
      const scene = g;
      try {
        g = $("portrait").getContext("2d");
        rect(0, 0, 76, 49, "#9adbd6");
        rect(0, 42, 76, 7, "#64ab7e");
        person(44, 43, shirts[avatar], 1, 0, true);
      } finally {
        g = scene;
      }
    }
    function choice(name, options, value, change) {
      const label = document.createElement("label"),
        select = document.createElement("select");
      label.textContent = name;
      for (const item of options) select.add(new Option(item, item));
      select.selectedIndex = value;
      select.onchange = () => {
        change(select.selectedIndex);
        preview();
      };
      label.append(select);
      $("wardrobe").append(label);
    }
    choice(
      "Jacket",
      ["Coral", "Teal", "Violet", "Gold"],
      avatar,
      (v) => (avatar = v),
    );
    choice(
      "Headwear",
      ["Cap", "Pom-pom hat", "Bunny ears", "None"],
      hat,
      (v) => (hat = v),
    );
    choice(
      "Skin tone",
      ["Honey", "Chestnut", "Cocoa", "Peach"],
      tone,
      (v) => (tone = v),
    );
    choice(
      "Companion",
      ["None", "Ginger cat", "Midnight cat"],
      pet,
      (v) => (pet = v),
    );
    preview();
    if (diary.stamps.length >= 3)
      choice(
        "Transport",
        ["Walking", "Bicycle"],
        ride ? 1 : 0,
        (v) => (ride = !!v),
      );
    $("doneLook").onclick = () => $("modal").close();
    $("still").onclick = () => {
      $("motion").click();
      $("still").textContent = reduce ? "Resume motion" : "Pause motion";
    };
    $("snap").onclick = () => {
      let copy = document.createElement("canvas");
      copy.width = lane.width * 4;
      copy.height = lane.height * 4;
      let b = copy.getContext("2d");
      b.imageSmoothingEnabled = false;
      b.drawImage(lane, 0, 0, copy.width, copy.height);
      copy.toBlob((blob) => download(blob, "street.png"));
    };
  };
  lane.onclick = (e) => {
    if (film || !$("booth").hidden || room || trip) return;
    const u = (e.clientX * L) / innerWidth,
      v = (e.clientY * H0) / innerHeight;
    if (catSpot && Math.hypot(u - catSpot[0], v - catSpot[1]) < 17) {
      foundCat();
      return;
    }
    if (
      pet &&
      Math.hypot(u - (mid + x - cam - 20 * dir), v - floor + 13) < 13
    ) {
      cat();
      return;
    }
    if (v > floor - 30) {
      goal = clamp(cam + u - mid, -60, (street.length - 1) * pitch + 60);
      autoEnter = false;
      return;
    }
    if (!room && !trip)
      approach(Math.round((cam + (e.clientX * L) / innerWidth - mid) / pitch));
  };
  for (let [id, k] of [
    ["west", -1],
    ["east", 1],
  ]) {
    let el = $(id),
      startAt = 0,
      initial = 0;
    el.onpointerdown = (e) => {
      startAt = performance.now();
      initial = closest();
      el.setPointerCapture(e.pointerId);
      keys.add(k);
    };
    el.onlostpointercapture =
      el.onpointercancel =
      el.onpointerup =
        () => keys.delete(k);
    el.onclick = (e) => {
      if (!e.detail || performance.now() - startAt < 210) {
        goal =
          clamp((e.detail ? initial : closest()) + k, 0, street.length - 1) *
          pitch;
        autoEnter = false;
      }
    };
  }
  const joystick = $("joystick");
  function steer(e) {
    if (!joystick.hasPointerCapture(e.pointerId)) return;
    const bounds = joystick.getBoundingClientRect(),
      d = clamp(e.clientX - bounds.left - bounds.width / 2, -26, 26);
    joystick.firstElementChild.style.transform = "translateX(" + d + "px)";
    keys.clear();
    if (Math.abs(d) > 5) keys.add(Math.sign(d));
  }
  joystick.onpointerdown = (e) => {
    joystick.setPointerCapture(e.pointerId);
    steer(e);
  };
  joystick.onpointermove = steer;
  joystick.onlostpointercapture = () => {
    keys.clear();
    joystick.firstElementChild.style.transform = "";
  };
  const direction = (e) =>
    ({ a: -1, d: 1, arrowleft: -1, arrowright: 1 })[e.key.toLowerCase()];
  window.addEventListener("keydown", (e) => {
    if (
      !active ||
      $("saveSheet").open ||
      $("modal").open ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    )
      return;
    if (film) {
      if (e.target.tagName !== "SELECT" && e.target.tagName !== "INPUT") {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          $("advance").click();
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          $("rewind").click();
        }
      }
      if (e.key === "Escape") leaveFilm();
      return;
    }
    if (!$("booth").hidden) {
      if (e.key === "Escape") $("backPhoto").click();
      return;
    }
    if (e.target === $("mini") && e.key !== "Escape") return;
    if (trip) {
      if (e.key === "Escape") finishTrip();
      return;
    }
    let k = direction(e);
    if (e.key === "Escape") {
      if (room && window.roam?.current) exit();
      else if (room) begin(room);
      else exit();
      return;
    }
    if (room) return;
    if (k) {
      keys.add(k);
      e.preventDefault();
    }
    if (
      !e.repeat &&
      (e.key.toLowerCase() === "e" ||
        e.key === "ArrowUp" ||
        (e.key === "Enter" && e.target === lane))
    ) {
      e.preventDefault();
      approach(closest());
    }
  });
  window.addEventListener("keyup", (e) => keys.delete(direction(e)));
  if (location.hash.startsWith("#tour/"))
    load(location.hash.slice(6)).then(() => {
      if (all.length && profiles.length && !$("modal").open) launch(all);
    });
  if (location.hash.startsWith("#walk/"))
    load(location.hash.slice(6)).then(() => {
      if (all.length && profiles.length && !$("modal").open) begin(all[0]);
    });
  window.addEventListener("blur", () => keys.clear());
})();
