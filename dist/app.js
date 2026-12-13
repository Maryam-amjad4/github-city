const $ = (s) => document.getElementById(s),
  ctx = $("sky").getContext("2d"),
  C = ctx,
  pi = Math.PI,
  TAU = pi * 2,
  clamp = (a, b, c) => Math.min(c, Math.max(b, a)),
  esc = (v) =>
    String(v).replace(/[&<>"']/g, (k) => "&#" + k.charCodeAt(0) + ";"),
  day = (r) => r.created_at.slice(0, 10),
  mobile = () => W <= 760;
function githubLink(value) {
  try {
    const url = new URL(value);
    if (url.origin === "https://github.com" && !url.username && !url.password)
      return esc(url.href);
  } catch {}
  return "#";
}
$("closeCityDialog").onclick = () => $("modal").close();
$("closeSaveDialog").onclick = () => $("saveSheet").close();
let reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W,
  H,
  dpr,
  profiles = [],
  all = [],
  points = [],
  angle = 0,
  tilt = 0.65,
  zoom = 1,
  target = 1,
  t = 0,
  prev = 0,
  selected,
  city,
  drag,
  hover,
  dx = 0,
  dy = 0,
  job = 0,
  tipTimer,
  autoTour,
  recorder,
  travel = 0;
const imgs = ["sky"].map((n) => {
  let i = new Image();
  i.src = n + ".webp";
  return i;
});
function resize() {
  W = innerWidth;
  H = innerHeight;
  dpr = Math.min(devicePixelRatio, 1.6);
  $("sky").width = W * dpr;
  $("sky").height = H * dpr;
  C.scale(dpr, dpr);
}
onresize = resize;
resize();
const rnd = (i) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
function glow(x, y, r, col) {
  const g = C.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, "transparent");
  C.fillStyle = g;
  C.fillRect(x - r, y - r, r * 2, r * 2);
}
let originals = false,
  lang = "",
  source = [],
  origin = null,
  landing = 0;
let flight = null,
  night = false,
  view = null,
  weather = 0;
function building(r) {
  let info = [r.name, r.description, ...(r.topics || [])]
    .join(" ")
    .toLowerCase();
  if (r.archived) return "Museum";
  if (r.fork) return "Branch office";
  if (/game|gaming|arcade|chess/.test(info)) return "Arcade";
  if (/store|shop|commerce|market|cart/.test(info)) return "Market";
  if (/hospital|clinic|medical|health/.test(info)) return "Clinic";
  if (
    /machine.learning|neural|drone|model|\bai\b|\bml\b|jupyter/.test(
      info + " " + (r.language || "").toLowerCase(),
    )
  )
    return "Lab";
  if (/docu|notes|book|library/.test(info)) return "Library";
  if (/tool|api|backend|bot|script|engine|server/.test(info)) return "Workshop";
  if (/cyber|security|cryptograph|firewall/.test(info)) return "Fort";
  if (/android|mobile|ios\b|react.native/.test(info)) return "Mobile";
  if (/iot|hardware|arduino|robotic/.test(info)) return "Mill";
  if (/site|portfolio|web|design/.test(info)) return "Studio";
  return r.size > 8000 ? "Tower" : "House";
}
const model = {
  name: "Illustration",
  repos: Array.from({ length: 16 }, (_, i) => ({
    id: i + 1,
    name: [
      "market",
      "House",
      "site",
      "Workshop",
      "game",
      "lab model",
      "House",
      "notes",
      "Arcade",
      "House",
      "health",
      "api",
      "site",
      "Tower",
      "House",
      "Shop",
    ][i],
    size: i === 13 ? 15000 : 89 * i,
  })),
};
function paintTown() {
  const roam = window.roam?.current;
  const home = !profiles.length,
    group = home ? [model] : profiles,
    cols = group.length < 2 ? 1 : mobile() ? 2 : Math.min(3, group.length),
    rows = Math.ceil(group.length / cols);
  let sw = home && !mobile() ? W * 0.64 : W,
    sh = home && mobile() ? H * 0.51 : H - (home ? 30 : 164),
    tw = sw / cols,
    th = sh / rows;
  let seen = new Set(
    all.slice(0, construction ? construction.count : +$("clock").value),
  );
  C.fillStyle = weather === 2 ? "#95c1da" : night ? "#151739" : "#66c5d2";
  C.fillRect(0, 0, W, H);
  function poly(q, c, b) {
    C.beginPath();
    for (let v of q) C.lineTo(...v);
    C.closePath();
    C.fillStyle = c;
    C.fill();
    if (b) {
      C.strokeStyle = b;
      C.lineWidth = 0.85;
      C.stroke();
    }
  }
  function wire(q, c, w = 1) {
    C.beginPath();
    for (let v of q) C.lineTo(...v);
    C.strokeStyle = c;
    C.lineWidth = w;
    C.stroke();
  }
  function oval(x, y, r, h, c) {
    C.beginPath();
    C.ellipse(x, y, r, h, 0, 0, TAU);
    C.fillStyle = c;
    C.fill();
  }
  for (let i = 0; i < 560; i++) {
    let x = (rnd(i) * W + t * 3) % W,
      y = rnd(i + 90) * H;
    C.fillStyle = night ? "#45558a" : "#a1e6e8";
    C.fillRect(x, y, 3 + rnd(i + 4) * 17, 1.5);
    if (i % 6 === 0) C.fillRect(x - 4, y + 3, 6, 1);
  }
  for (let i = 0; i < 4; i++) {
    let x = (W * (0.06 + i * 0.31) + t * (i % 2 ? 7 : -7) + W) % W,
      y = H * (i % 2 ? 0.26 : 0.78) + Math.sin(t * 2 + i) * 2;
    wire(
      [
        [x - 29, y + 7],
        [x + 32, y + 7],
      ],
      "#ffffff88",
      2,
    );
    poly(
      [
        [x - 16, y],
        [x + 17, y],
        [x + 10, y + 6],
        [x - 10, y + 6],
      ],
      "#8f493d",
    );
    poly(
      [
        [x - 1, y - 29],
        [x - 1, y - 2],
        [x - 14, y - 2],
      ],
      "#fff4d4",
    );
    poly(
      [
        [x + 2, y - 24],
        [x + 2, y - 2],
        [x + 14, y - 2],
      ],
      "#f97851",
    );
  }
  let areas = group.map((p, i) => {
    let batch = home
      ? p.repos
      : all
          .filter((r) => r.owner.login === p.name)
          .sort(
            (a, b) =>
              (a.language || "~").localeCompare(b.language || "~") ||
              a.id - b.id,
          );
    let n = Math.max(3, Math.ceil(Math.sqrt(batch.length + 1))),
      w = Math.min(tw * 0.92, th * 1.46) * (home ? 1.05 : zoom);
    let x =
        (home && !mobile() ? W * 0.36 : 0) +
        tw / 2 +
        (i % cols) * tw +
        (home ? 0 : dx),
      y = home
        ? mobile()
          ? H * 0.245
          : H * 0.54
        : 88 + th * (Math.floor(i / cols) + 0.56) + dy;
    if (!home) {
      x = W / 2 + (x - W / 2 - dx) * zoom + dx;
      y = H / 2 + (y - H / 2 - dy) * zoom + dy;
    }
    if (roam && p.name === roam.user) {
      n = roam.n;
      w = roam.scale * (2 * n + 1);
      x = roam.cx - ((roam.pos[0] - roam.pos[1]) * roam.scale) / 2;
      y = roam.cy - (roam.pos[0] + roam.pos[1] - 2 * n) * roam.scale * 0.255;
    }
    return { p, batch, n, w, x, y };
  });
  if (!roam && !home && +$("clock").value === all.length)
    for (let e of edges) {
      let a = areas[e.from],
        b = areas.find((l) => l.p.name === e.repo.owner.login);
      if (!b || !seen.has(e.repo)) continue;
      wire(
        [
          [a.x, a.y],
          [b.x, b.y],
        ],
        "#253852",
        14,
      );
      wire(
        [
          [a.x, a.y],
          [b.x, b.y],
        ],
        "#e6c28d",
        9,
      );
      let f = (t * 0.12) % 1;
      C.save();
      C.translate(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f);
      C.rotate(Math.atan2(b.y - a.y, b.x - a.x));
      for (let k = 0; k < 3; k++) {
        C.fillStyle = "#26314c";
        C.fillRect(-k * 13 - 6, -5, 12, 10);
        C.fillStyle = k ? "#399283" : "#ed653d";
        C.fillRect(-k * 13 - 5, -4, 10, 8);
        C.fillStyle = "#ffe497";
        C.fillRect(-k * 13, -3, 3, 6);
      }
      C.restore();
    }
  let flag;
  for (let { p, batch, n, w, x, y } of areas) {
    if (roam && p.name !== roam.user) continue;
    let s = w / (2 * n + 1),
      d = n / 2 + 0.19;
    function P(a, b, z = 0) {
      return [x + (a - b) * s, y + ((a + b) * 0.51 - z) * s];
    }
    const ring = (a, b, r, z) => [
      P(a - r, b - r, z),
      P(a + r, b - r, z),
      P(a + r, b + r, z),
      P(a - r, b + r, z),
    ];
    const ink = night ? "#100f2a" : "#354551",
      lit = night ? "#ffcb78" : "#325875";
    function box(a, b, r, z, h, top, left, right, outline = ink) {
      let A = ring(a, b, r, z),
        B = ring(a, b, r, z + h);
      poly([B[3], B[2], A[2], A[3]], left, outline);
      poly([B[2], B[1], A[1], A[2]], right, outline);
      poly(B, top, outline);
    }
    function tree(a, b, f) {
      let [u, v] = P(a, b, 0.07),
        r = s * (0.103 + f * 0.044);
      oval(u + r * 0.4, v, r * 1.4, r * 0.56, "#21354255");
      wire(
        [
          [u, v],
          [u, v - r * 2],
        ],
        "#574037",
        r * 0.38,
      );
      for (let i = 0; i < 3; i++)
        oval(
          u,
          v - r * (1.48 + i * 0.48),
          r * (1 - 0.14 * i),
          r * 0.86,
          (night
            ? ["#125463", "#187e83", "#41c3a7"]
            : ["#23705b", "#349859", "#83bf58"])[i],
        );
    }
    for (let step = 3; step > 0; step--)
      poly(
        ring(0, 0, d + step * 0.13, -0.17),
        night ? "#6986b326" : "#cbf5df40",
      );
    for (let j = 0; j < 4; j++) {
      let u = d + 0.15 + j * 0.15;
      box(u, -0.32, 0.077, -0.19, 0.08, "#cb9063", "#8e644c", "#764336", null);
    }
    for (let j = 0; j < 3; j++)
      box(
        d + 0.1 + j * 0.24,
        -0.4,
        0.026,
        -0.22,
        0.2,
        "#ffecb4",
        "#875948",
        "#5e3a35",
      );

    box(
      0,
      0,
      d + 0.1,
      -0.23,
      0.1,
      night ? "#67698f" : "#fff0bd",
      "#bb966f",
      "#997359",
      null,
    );
    box(
      0,
      0,
      d,
      -0.13,
      0.13,
      night ? "#292b4e" : "#758792",
      night ? "#382244" : "#e2b67b",
      night ? "#271541" : "#b78862",
    );
    for (let j = 0; j <= n; j++) {
      let k = j - n / 2;
      for (let rev of [true, false]) {
        let at = (q) => (rev ? P(k, q, 0.01) : P(q, k, 0.01));
        C.setLineDash([s * 0.055, s * 0.059]);
        wire([at(-d), at(d)], "#fff3bdad", Math.max(0.6, s * 0.012));
        C.setLineDash([]);
        {
          let pos =
            (((t * 0.036 + rnd(j + 13 * +rev)) % 1) * 2 - 1) * (d - 0.1);
          let [u, v] = at(pos);
          box(
            rev ? k : pos,
            rev ? pos : k,
            0.068,
            0.02,
            0.05,
            rev ? "#fff2d8" : "#ffb934",
            "#e75538",
            "#7a3443",
            null,
          );
          box(
            rev ? k : pos,
            rev ? pos : k,
            0.046,
            0.07,
            0.044,
            rev ? "#e23d2c" : "#ffd447",
            "#436377",
            "#23485a",
            null,
          );
          if (night) glow(u, v, s * 0.14, "#ffcb70");
        }
      }
    }
    let lots = Array.from({ length: n * n }, (_, j) => ({
      a: (j % n) - (n - 1) / 2,
      b: Math.floor(j / n) - (n - 1) / 2,
    })).sort((a, b) => Math.hypot(a.a, a.b) - Math.hypot(b.a, b.b));
    lots
      .slice(0, batch.length)
      .sort((l, r) => l.a - r.a || l.b - r.b)
      .forEach((l, j) => (l.repo = batch[j]));
    for (let { a, b, repo: r } of lots.sort((l, r) => l.a + l.b - r.a - r.b)) {
      if (roam) {
        r = roam.byLot.get(a + "," + b);
        const [u, v] = P(a, b, 0);
        if (u < -s || u > W + s || v < -s || v > H + 3 * s) continue;
      }
      let on = r && (r === selected || r === hover),
        open = r && (home || seen.has(r)),
        grass = weather === 2 ? "#edfaff" : night ? "#246258" : "#96ce76";
      box(
        a,
        b,
        roam ? 0.34 : 0.425,
        0,
        0.047,
        on ? "#ffcb53" : open ? (night ? "#625881" : "#eadbc6") : grass,
        night ? "#504363" : "#b1b2a1",
        night ? "#353053" : "#9a9a89",
        null,
      );
      if (!open) {
        tree(a - 0.16, b, 0.6);
        tree(a + 0.13, b - 0.16, 0.9);
        tree(a + 0.19, b + 0.18, 0.1);
        continue;
      }
      let fraction = construction
        ? clamp((prev - construction.times.get(r)) / 680, 0, 1)
        : 1;
      let rising = fraction < 1;
      if (rising) {
        let ground = P(a, b, 0)[1];
        C.save();
        C.translate(0, ground);
        C.scale(1, Math.max(0.02, 1 - (1 - fraction) ** 2));
        C.translate(0, -ground);
      }
      if (roam) {
        const [u, v] = P(a, b, 0);
        C.save();
        C.translate(u, v);
        C.scale(0.65, 0.65);
        C.translate(-u, -v);
        if (
          Math.abs(u - roam.cx) < 0.47 * s &&
          v > roam.cy &&
          v < roam.cy + 1.1 * s
        )
          C.globalAlpha = 0.24;
      }
      let type = building(r),
        seed = r.id,
        roof = ["House", "Studio", "Market", "Library", "Museum"].includes(
          type,
        ),
        high =
          ["Tower", "Lab"].includes(type) ||
          (type === "Branch office" && seed % 3 !== 0),
        shop = type === "Market" || type === "Arcade",
        size = clamp(Math.log10(r.size + 1) / 5, 0, 1),
        h = high ? 0.67 + size * 0.44 + (seed % 4) * 0.095 : 0.4 + size * 0.27,
        z = 0.05 + h;
      let accent =
        {
          Market: "#ec6045",
          Arcade: "#ee4f89",
          Workshop: "#ecab37",
          Clinic: "#2faeaf",
          Lab: "#3da3c9",
          Museum: "#8268ad",
          Studio: "#327b98",
          Library: "#b45147",
        }[type] || ["#db6743", "#58938f", "#e59841", "#546ca6"][seed % 4];
      let glass = night ? "#ffca65" : high ? "#38819f" : "#43647a",
        wall = night ? "#534871" : high ? "#d2e5ed" : "#fff1d2",
        shadow = night ? "#312c56" : high ? "#8daab9" : "#dbbd99";
      if (on) {
        wire(
          [...ring(a, b, 0.421, 0.07), P(a - 0.421, b - 0.421, 0.07)],
          "#fff57a",
          3,
        );
      }
      box(a, b, 0.307, 0.05, h, accent, wall, shadow);
      for (let sign of [-1, 1]) {
        let at = (f, v) =>
          sign < 0 ? P(a + f, b + 0.31, v) : P(a + 0.31, b - f, v);
        function pane(l, r, v, H, col) {
          poly([at(l, v), at(r, v), at(r, v + H), at(l, v + H)], col);
        }
        let floors = Math.max(1, Math.floor(h / 0.22));
        for (let j = 0; j < floors; j++) {
          for (let k = 0; k < 3; k++) {
            let u = -0.255 + k * 0.188;
            pane(
              u,
              u + 0.126,
              0.105 + (j * h) / floors,
              0.126,
              night && rnd(k + seed + j * 4) < 0.26 ? "#202042" : glass,
            );
            if (s > 27)
              pane(
                u,
                u + 0.126,
                0.205 + (j * h) / floors,
                0.021,
                night ? "#ffecab" : "#90dadd",
              );
          }
          if (high) pane(-0.3, 0.3, 0.08 + (j * h) / floors, 0.021, accent);
        }
        if (sign < 0) {
          pane(-0.069, 0.069, 0.05, 0.235, ink);
          pane(-0.052, 0.044, 0.13, 0.12, "#92cad4");
        }
      }
      if (roof || (type === "Branch office" && seed % 3 === 0)) {
        if (weather === 2) accent = "#f8feff";

        let q = ring(a, b, 0.356, z),
          u = P(a, b - 0.36, z + 0.32),
          v = P(a, b + 0.36, z + 0.32);
        poly([q[3], v, q[2]], wall, ink);
        poly([q[0], u, v, q[3]], accent, ink);
        poly([u, q[1], q[2], v], accent, ink);
        poly([u, q[1], q[2], v], "#31213544");
        for (let l = 1; l < 5; l++)
          wire(
            [
              P(a + 0.071 * l, b - 0.35, z + 0.32 - l * 0.064),
              P(a + 0.071 * l, b + 0.35, z + 0.32 - l * 0.064),
            ],
            "#3a20364a",
          );
        if (!shop)
          box(
            a - 0.13,
            b - 0.13,
            0.048,
            z + 0.19,
            0.21,
            "#fad3a4",
            "#c5734a",
            "#944837",
          );
        z += 0.32;
      } else {
        box(
          a,
          b,
          0.325,
          z,
          0.043,
          weather === 2 ? "#f8feff" : night ? "#59477b" : "#eee3cc",
          accent,
          accent,
        );
        if (type === "Lab") {
          let [u, v] = P(a, b, z + 0.08);
          oval(u, v, s * 0.2, s * 0.19, "#5ebdcc");
          oval(u - s * 0.055, v - s * 0.054, s * 0.07, s * 0.05, "#ceffef");
          z += 0.24;
        } else if (type === "Clinic") {
          let [u, v] = P(a, b, z + 0.06);
          wire(
            [
              [u - s * 0.12, v],
              [u + s * 0.12, v],
            ],
            "#df443c",
            s * 0.065,
          );
          wire(
            [
              [u, v - s * 0.09],
              [u, v + s * 0.09],
            ],
            "#df443c",
            s * 0.066,
          );
        } else if (type === "Branch office" && seed % 3 === 1) {
          box(a, b, 0.204, z + 0.04, 0.19, accent, wall, shadow);
          box(a, b, 0.14, z + 0.23, 0.08, wall, shadow, glass);
          let [X, Y] = P(a, b, z + 0.55);
          wire([[X, Y], P(a, b, z + 0.3)], ink, 1.4);
          poly(
            [
              [X, Y],
              [X + s * 0.18, Y + s * 0.05],
              [X, Y + s * 0.1],
            ],
            "#f76447",
          );
          z += 0.31;
        } else if (!shop) {
          box(a - 0.08, b - 0.05, 0.123, z + 0.04, 0.13, wall, shadow, glass);
          wire([P(a, b, z + 0.17), P(a, b, z + 0.43)], ink, 1.4);
          oval(...P(a, b, z + 0.43), 2, 2, "#ff6050");
          z += 0.2;
        }
      }
      if (shop || type === "Studio")
        for (let l = 0; l < 7; l++) {
          let u = a - 0.31 + l * 0.09;
          poly(
            [
              P(u, b + 0.31, 0.38),
              P(u + 0.09, b + 0.31, 0.38),
              P(u + 0.09, b + 0.44, 0.3),
              P(u, b + 0.44, 0.3),
            ],
            l % 2 ? "#fff4d0" : accent,
          );
        }
      if (type === "Arcade" && s > 31) {
        let [u, v] = P(a, b, z + 0.16);
        C.font = "bold " + Math.round(s * 0.135) + "px monospace";
        C.textAlign = "center";
        C.fillStyle = "#2c1747";
        C.fillRect(u - s * 0.34, v - s * 0.16, s * 0.68, s * 0.22);
        C.fillStyle = "#ff9fcb";
        C.fillText("ARCADE", u, v);
      }
      if (seed % 4 === 0) {
        let [u, v] = P(a - 0.36, b + 0.36, 0.05);
        wire(
          [
            [u, v],
            [u, v - s * 0.285],
          ],
          ink,
          Math.max(1, s * 0.023),
        );
        oval(u, v - s * 0.3, s * 0.04, s * 0.055, "#ffec98");
        if (night) glow(u, v - s * 0.3, s * 0.25, "#ffc64099");
      }
      if (seed % 3 !== 0) tree(a + 0.35, b + 0.29, 0.16);
      if (roam) {
        C.restore();
        if (
          (r === roam.star.repo && r.stargazers_count > 0) ||
          r === roam.first.repo
        ) {
          const [mx, my] = P(a, b, (z + 0.4) * 0.65);
          oval(mx, my, 14, 14, "#173648");
          C.fillStyle = "#ffd473";
          C.font = "bold 16px system-ui";
          C.textAlign = "center";
          C.fillText(r === roam.first.repo ? "1" : "★", mx, my + 5);
        }
      }
      if (rising) {
        C.restore();
        const [cx, cy] = P(a, b, 0);
        for (let j = 0; j < 7; j++) {
          const angle = (j * 6.28) / 7;
          oval(
            cx + Math.cos(angle) * s * fraction * 0.65,
            cy +
              s * (0.13 + Math.sin(angle) * fraction * 0.28) -
              s * fraction * 0.24,
            s * 0.09 * (1 - fraction),
            s * 0.066 * (1 - fraction),
            "#fff0bf",
          );
        }
      }
      let [X, Y] = P(a, b, (z + 0.1) * (roam ? 0.65 : 1));
      if (!home) {
        points.push({
          repo: r,
          x: X,
          y: Y,
          bottom: P(a, b, 0.02)[1] + s * 0.32,
          r: s * 0.59,
        });
        if (on && (!flag || r === hover)) flag = [X, Y, r.name];
      }
    }
    if (!home) {
      if (roam) continue;
      let title = p.name + "  ·  " + batch.filter((r) => seen.has(r)).length;
      badge(x, y + w * 0.255 + s * 0.36, title, Math.min(tw - 12, 310));
    }
  }
  if (weather) {
    for (let j = 0; j < 300; j++) {
      let xx = rnd(j) * W + Math.sin(t + j) * 7,
        yy = (rnd(j + 9) * H + t * (weather === 2 ? 23 : 410)) % H;
      if (weather === 2) oval(xx, yy, (j % 3) + 1, (j % 3) + 1, "#ffffffd9");
      else
        wire(
          [
            [xx, yy],
            [xx - 5, yy + 15],
          ],
          "#cbeeff72",
        );
    }
  }
  if (roam) window.roam.draw();
  if (flag) badge(flag[0], flag[1] - 15, flag[2], 260, true);
  function badge(u, v, title, max, on = false) {
    C.font = "bold " + mSize() + "px monospace";
    C.textAlign = "center";
    let width = Math.min(max, C.measureText(title).width + 26);
    C.fillStyle = on ? "#ffca66" : "#1c3949";
    C.fillRect(u - width / 2, v - 16, width, 28);
    C.fillStyle = on ? "#142934" : "#fff7db";
    C.fillText(title, u, v + 3, width - 14);
  }
  function mSize() {
    return mobile() ? 11 : 14;
  }
}

function recap() {
  const years = [
    ...new Set(source.map((r) => r.created_at.slice(0, 4))),
  ].reverse();
  show(
    '<h2>Your year in projects</h2><div class="row wrap"><select aria-label="Account" id="account">' +
      profiles.map((p) => "<option>" + esc(p.name) + "</option>").join("") +
      '</select><select aria-label="Year" id="year">' +
      years.map((y) => "<option>" + y + "</option>").join("") +
      '</select></div><p>Each dot marks a public project created that year. Rings mark forks. The chart includes all languages and ignores view filters.</p><canvas id="print" width="1080" height="1350" style="display:block;position:static;width:100%;height:auto;cursor:default"></canvas><div class="row wrap" style="margin-top:14px"><button id="saveYear" class="go">Save poster</button><button id="movie">Save 12s film</button></div><p id="progress" role="status"></p>',
  );
  const canvas = $("print"),
    b = canvas.getContext("2d"),
    name = $("account"),
    year = $("year"),
    movie = $("movie"),
    progress = $("progress"),
    save = $("saveYear");
  let frameId,
    stream,
    capturing = false;
  const fmt = (i) =>
    new Date(Date.UTC(2020, i, 1)).toLocaleString("en", {
      month: "short",
      timeZone: "UTC",
    });
  function render(v = 1) {
    const batch = source.filter(
        (r) =>
          r.owner.login === name.value && r.created_at.startsWith(year.value),
      ),
      n = batch.length;
    let displayed = batch.slice(0, Math.ceil(n * v)),
      own = batch.filter((r) => !r.fork),
      languages = counts(own.filter((r) => r.language));
    function text(
      str,
      x,
      y,
      sz,
      colour = "#fff2df",
      type = "Arial",
      lim = 932,
    ) {
      b.fillStyle = colour;
      b.font = sz + "px " + type;
      b.textAlign = "left";
      b.fillText(str, x, y, lim);
    }
    b.fillStyle = "#060b13";
    b.fillRect(0, 0, 1080, 1350);
    if (imgs[0].naturalWidth) {
      b.globalAlpha = 0.53;
      b.drawImage(imgs[0], -680, 0, 2388, 1350);
      b.globalAlpha = 1;
    }
    text("GitHub City", 70, 81, 31);
    text(year.value, 881, 83, 46, "#ffc48a", "Georgia");
    text("@" + name.value, 68, 184, 78, "#fff2df", "Georgia");
    let x = 540,
      y = 604;
    const hues = [
      "#74c9ec",
      "#ff9570",
      "#96a8ff",
      "#8bddbd",
      "#f2a3de",
      "#ffcc88",
    ];
    for (let j = 0; j < 12; j++) {
      let a = (j * TAU) / 12 - pi / 2;
      b.strokeStyle = "#ffffff28";
      b.beginPath();
      b.moveTo(x + 92 * Math.cos(a), y + 92 * Math.sin(a));
      b.lineTo(x + 315 * Math.cos(a), y + 315 * Math.sin(a));
      b.stroke();
      text(
        fmt(j),
        x + 355 * Math.cos(a) - 24,
        y + 355 * Math.sin(a) + 9,
        27,
        "#e8e1d6",
      );
    }
    for (let rad of [105, 151, 197, 243, 289, 320]) {
      b.beginPath();
      b.arc(x, y, rad, 0, TAU);
      b.strokeStyle = "#ffe1b638";
      b.stroke();
    }
    let grid = Array(12).fill(0);
    for (let r of displayed) {
      let month = +r.created_at.slice(5, 7) - 1,
        idx = grid[month]++,
        a =
          ((month + [0, 1, -1, 2, -2][Math.floor(idx / 5) % 5] * 0.17) * TAU) /
            12 -
          pi / 2,
        rad = 105 + (idx % 5) * 46 + Math.floor(idx / 25) * 1.1,
        sz = 6 + Math.min(11, Math.log10(r.size + 1) * 2);
      b.beginPath();
      b.arc(x + rad * Math.cos(a), y + rad * Math.sin(a), sz, 0, TAU);
      b.fillStyle = b.strokeStyle = hues[color(r)];
      b.lineWidth = 3;
      if (r.fork) b.stroke();
      else b.fill();
      b.lineWidth = 1;
    }
    b.textAlign = "center";
    b.fillStyle = "#fff3dd";
    b.font = "70px Georgia";
    b.fillText(displayed.length, x, y + 8);
    b.font = "22px Arial";
    b.fillText(displayed.length === 1 ? "project" : "projects", x, y + 42);
    let latest = displayed.at(-1);
    text(
      v < 1 && latest
        ? day(latest) + "   /   " + latest.name
        : own.length + " non-forks     " + (n - own.length) + " forks",
      70,
      1050,
      46,
      "#ffca95",
      "Georgia",
    );
    text(
      languages.length
        ? "Primary languages of non-forks"
        : "No primary language recorded for non-forks",
      70,
      1128,
      29,
    );
    text(
      languages
        .slice(0, 4)
        .map(([l, c]) => l + "  " + c)
        .join("     "),
      70,
      1180,
      33,
    );
    text(
      "Visible public projects by creation month   /   Rings indicate forks",
      70,
      1287,
      25,
      "#d8d7d2",
    );
    progress.textContent = capturing
      ? "Recording… " + Math.round(v * 100) + "%"
      : n +
        " projects created in " +
        year.value +
        ". " +
        (profiles.find((p) => p.name === name.value).issue || "");
  }
  name.onchange = year.onchange = () => render();
  render();
  save.onclick = () =>
    canvas.toBlob((blob) =>
      download(blob, name.value + "-" + year.value + ".png"),
    );
  movie.disabled = !window.MediaRecorder || !canvas.captureStream || !!recorder;
  movie.onclick = () => {
    stream = canvas.captureStream(24);
    let chunks = [],
      rec = new MediaRecorder(stream);
    recorder = rec;
    capturing = true;
    name.disabled = year.disabled = save.disabled = movie.disabled = true;
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      recorder = null;
      if (capturing) {
        download(
          new Blob(chunks, { type: rec.mimeType }),
          name.value +
            "-" +
            year.value +
            (rec.mimeType.includes("mp4") ? ".mp4" : ".webm"),
        );
        capturing = false;
        name.disabled = year.disabled = save.disabled = movie.disabled = false;
        render();
        progress.textContent = "Film saved.";
      }
    };
    rec.start();
    let start = performance.now();
    function tick(now) {
      if (!$("modal").open || !canvas.isConnected) {
        capturing = false;
        rec.stop();
        return;
      }
      let elapsed = now - start;
      render(Math.min(1, elapsed / 10000));
      if (elapsed >= 12000) rec.stop();
      else frameId = requestAnimationFrame(tick);
    }
    frameId = requestAnimationFrame(tick);
  };
}

function counts(batch) {
  let map = new Map();
  for (let r of batch)
    map.set(
      r.language || "Unclassified",
      (map.get(r.language || "Unclassified") || 0) + 1,
    );
  return [...map].sort((a, b) => b[1] - a[1]);
}
function story(i) {
  let box = $("story");
  box.hidden = !profiles.length;
  if (box.hidden) return;
  let batch = all.slice(0, i),
    last = batch.at(-1),
    a = counts(batch.filter((r) => r.language)),
    forks = batch.filter((r) => r.fork).length;
  let title =
      last && i < all.length
        ? last.full_name
        : profiles.map((p) => p.name).join("  /  "),
    line =
      last && i < all.length
        ? (last.fork ? "Fork created" : "Project created") + " · " + day(last)
        : batch.length +
          " visible · " +
          forks +
          " forks" +
          (a.length ? " · " + a[0][1] + " primarily " + a[0][0] : "");
  box.innerHTML =
    "<strong>" +
    esc(title) +
    "</strong><small>" +
    esc(line) +
    (originals ? " · forks hidden" : "") +
    (lang ? " · " + esc(lang) : "") +
    "</small>";
}
function subset(data, hide, language) {
  return data.filter(
    (r) =>
      (!hide || !r.fork) &&
      (!language || (r.language || "Unclassified") === language),
  );
}
function filterView(hide, language) {
  let old = +$("clock").value,
    cut = old < all.length ? all[old - 1]?.created_at || "0" : null;
  originals = hide;
  lang = language;
  all = subset(source, hide, language);
  stop();
  closePanel();
  fit();
  $("filters").textContent = hide || lang ? "Filter •" : "Filter";
  $("clock").max = Math.max(1, all.length);
  $("clock").min = 0;
  $("play").disabled = $("guide").disabled = $("clock").disabled = !all.length;
  step(cut ? all.filter((r) => r.created_at <= cut).length : all.length);
}
$("filters").onclick = () => {
  stop();
  show(
    '<h2>Which projects?</h2><label><input style="width:auto" type="checkbox" id="hideForks" ' +
      (originals ? "checked" : "") +
      '> Hide forks (copies of other projects)</label><label>Main language &nbsp;<select id="language"><option value="">All languages</option>' +
      counts(source)
        .map(
          ([n, c]) =>
            '<option value="' +
            esc(n) +
            '" ' +
            (n === lang ? "selected" : "") +
            ">" +
            esc(n) +
            " · " +
            c +
            "</option>",
        )
        .join("") +
      '</select></label><p id="summary"></p><button id="apply" class="go">Show projects</button> <button id="clear">Clear filters</button>',
  );
  function summary() {
    let batch = subset(source, $("hideForks").checked, $("language").value);
    $("summary").textContent =
      batch.length + " of " + source.length + " projects across all dates.";
  }
  summary();
  $("language").onchange = $("hideForks").onchange = summary;
  $("apply").onclick = () => {
    filterView($("hideForks").checked, $("language").value);
    $("modal").close();
  };
  $("clear").onclick = () => {
    filterView(false, "");
    $("modal").close();
  };
};
function color(r) {
  return (
    {
      Python: 3,
      JavaScript: 5,
      TypeScript: 2,
      "C++": 1,
      Go: 0,
      Java: 5,
      Rust: 1,
      HTML: 4,
      CSS: 4,
    }[r.language] ?? r.id % 6
  );
}
let construction = null;
function construct() {
  stop();
  if (!all.length || reduce) {
    step(all.length);
    return;
  }
  const gap = Math.min(470, 7800 / all.length),
    start = performance.now();
  construction = {
    gap,
    start,
    count: 0,
    times: new Map(all.map((r, i) => [r, start + i * gap])),
  };
  $("play").textContent = "Skip build";
}
let movieStart = null;
function frame(ms) {
  let dt = Math.min(0.08, (ms - prev) / 1000);
  prev = ms;
  if (typeof window !== "undefined" && window.streetTick?.(dt)) {
    requestAnimationFrame(frame);
    return;
  }
  if (!reduce && !drag && !$("modal").open) t += dt;
  zoom += (target - zoom) * (reduce ? 1 : 0.16);
  if (construction) {
    const c = construction;
    c.count = clamp(1 + Math.floor((ms - c.start) / c.gap), 0, all.length);
    $("date").textContent = "Building " + c.count + " / " + all.length;
    if (reduce || ms - c.start >= (all.length - 1) * c.gap + 680) stop();
  }
  if (movieStart !== null) {
    let i = clamp(
      1 + Math.floor(((ms - movieStart) * all.length) / 12000),
      1,
      all.length,
    );
    if (i !== +$("clock").value) step(i);
    if (ms - movieStart >= 12500) stop();
  }
  if (flight) {
    let f = clamp((ms - flight.start) / 620, 0, 1),
      q = (1 - f) ** 3;
    dx = flight.x + (flight.from.dx - flight.x) * q;
    dy = flight.y + (flight.from.dy - flight.y) * q;
    zoom = flight.z + (flight.from.zoom - flight.z) * q;
    if (f >= 1) flight = null;
  }
  points = [];
  window.roam?.advance(dt);
  paintTown();
  requestAnimationFrame(frame);
}
function hit(e) {
  return points
    .slice()
    .reverse()
    .find(
      (p) =>
        Math.abs(p.x - e.clientX) < p.r &&
        e.clientY >= p.y &&
        e.clientY <= p.bottom,
    );
}
const sky = $("sky");
sky.onpointerdown = (e) => {
  flight = null;
  stop();
  sky.setPointerCapture(e.pointerId);
  drag = {
    x: e.clientX,
    y: e.clientY,
    a: angle,
    b: tilt,
    m: e.shiftKey || e.button === 2,
    dx,
    dy,
  };
};
sky.oncontextmenu = (e) => e.preventDefault();
sky.onpointermove = (e) => {
  if (drag) {
    let u = e.clientX - drag.x,
      v = e.clientY - drag.y;
    if (profiles.length && !window.roam?.current) {
      dx = drag.dx + u;
      dy = drag.dy + v;
    }
  } else {
    pointed = hit(e)?.f;
    hover = hit(e)?.repo;
    sky.style.cursor = hit(e) ? "pointer" : "grab";
  }
};
sky.onpointerleave = () => {
  pointed = null;
  hover = null;
};
sky.onpointercancel = () => (drag = null);
sky.onpointerup = (e) => {
  if (drag && Math.hypot(drag.x - e.clientX, drag.y - e.clientY) < 7) {
    let p = hit(e);
    if (window.roam?.current) {
      if (p?.repo) window.roam.pick(p.repo);
    } else if (p?.repo) inspect(p.repo);
    else closePanel();
  }
  drag = null;
};
function scale(f, x = W / 2, y = H / 2) {
  flight = null;
  let a = target;
  target = clamp(a * f, 0.4, 14);
  dx = ((dx - x + W / 2) * target) / a + x - W / 2;
  dy = ((dy - y + H / 2) * target) / a + y - H / 2;
}
sky.onwheel = (e) => {
  if (window.roam?.current) {
    if (!e.ctrlKey)
      window.roam.current.scale = clamp(
        window.roam.current.scale * Math.exp(-e.deltaY * 0.001),
        42,
        210,
      );
    return;
  }
  if (profiles.length && !e.ctrlKey && !e.metaKey)
    scale(Math.exp(-e.deltaY * 0.001), e.clientX, e.clientY);
};
$("plus").onclick = () => scale(1.35);
$("minus").onclick = () => scale(0.74);
function fit() {
  flight = null;
  dx = dy = angle = 0;
  target = 1;
  tilt = 0.65;
}
$("reset").onclick = () => {
  stop();
  closePanel();
  fit();
};
function tip(s) {
  clearTimeout(tipTimer);
  $("note").textContent = s;
  tipTimer = setTimeout(() => ($("note").textContent = ""), 5500);
}
function show(s) {
  stop();
  $("content").innerHTML = s;
  $("modal").setAttribute(
    "aria-label",
    $("content").querySelector("h2")?.textContent || "City options",
  );
  $("modal").showModal();
  $("modal").scrollTop = 0;
  $("content").querySelector("input:not([type=checkbox])")?.focus();
}
function stop() {
  if (construction) {
    construction = null;
    step(all.length);
  }
  movieStart = null;

  clearInterval(autoTour);
  $("play").textContent = "Rebuild";
  $("guide").textContent = "Tour";
}
function step(i) {
  story(i);
  $("clock").value = i;
  let r = all[i - 1];
  $("date").textContent = r
    ? day(r) + " · " + i + "/" + all.length
    : all.length
      ? "Before first project"
      : "No projects";
  $("clock").setAttribute(
    "aria-valuetext",
    $("date").textContent + (r ? " · " + r.full_name : ""),
  );
  $("info").textContent =
    profiles.length +
    " profile" +
    (profiles.length > 1 ? "s" : "") +
    " · " +
    all.length +
    " projects";
}
function closePanel() {
  if ($("focus").contains(document.activeElement)) $("list").focus();
  flight = null;
  tip("");
  if (view) {
    ({ dx, dy, zoom, target } = view);
    view = null;
  }
  selected = null;

  city = null;
  $("focus").hidden = true;
  $("focus").innerHTML = "";
}
$("clock").oninput = (e) => {
  stop();
  closePanel();
  step(+e.target.value);
};
$("play").onclick = () => {
  if (construction) return stop();
  closePanel();
  step(all.length);
  construct();
};
let edges = [],
  warnings = [],
  cache = new Map();
async function api(path) {
  let old = cache.get(path);
  if (old && Date.now() - old.when < 600000) return old.data;
  let res = await fetch("https://api.github.com/" + path, {
    signal: AbortSignal.timeout(18000),
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
  });
  if (!res.ok)
    throw Error(
      res.status === 404
        ? "No public result. Check the name or visibility."
        : res.status === 403 || res.status === 429
          ? "GitHub request limit or access restriction. Try later."
          : "GitHub returned " + res.status,
    );
  let data = await res.json();
  cache.set(path, { when: Date.now(), data });
  return data;
}
function parse(s) {
  let names = [
    ...new Set(
      s
        .trim()
        .split(/[\s,]+/)
        .filter(Boolean)
        .map((s) =>
          s
            .replace(/^https?:\/\/github\.com\//i, "")
            .replace(/\/$/, "")
            .replace(/^@/, "")
            .toLowerCase(),
        ),
    ),
  ];
  if (
    names.length < 1 ||
    names.length > 5 ||
    names.some((s) => !/^[a-z0-9][a-z0-9-]{0,38}$/i.test(s))
  )
    throw Error("Enter one to five GitHub usernames separated by commas.");
  return names;
}
async function profile(name) {
  let repos = [],
    issue = "",
    path =
      "users/" +
      name +
      "/repos?type=owner&sort=created&direction=desc&per_page=100&page=";
  for (let i = 1; i <= 5; i++) {
    try {
      let list = await api(path + i);
      repos.push(...list);
      if (list.length < 100) break;
      if (i === 5)
        issue = "Reached the 500-project limit. Older projects may be omitted.";
    } catch (e) {
      if (!repos.length) throw e;
      issue = e.message;
      break;
    }
  }
  repos = Array.from(new Map(repos.map((r) => [r.id, r])).values()).reverse();
  return {
    name: repos[0]?.owner.login || name,
    repos,
    issue,
    when: new Date(cache.get(path + 1).when).toLocaleTimeString(),
  };
}
async function load(s) {
  let ids;
  try {
    ids = parse(s);
  } catch (e) {
    return problem(e.message);
  }
  clearError();
  let id = ++job;
  stop();
  $("modal").close();
  $("note").classList.toggle("loading", !reduce);
  tip("🚂  Collecting public projects from GitHub…");
  let data = await Promise.allSettled(ids.map(profile));
  if (id !== job) return;
  $("note").classList.remove("loading");
  let ok = data.filter((x) => x.status === "fulfilled").map((x) => x.value);
  warnings = data.flatMap((x, i) =>
    x.reason
      ? [ids[i] + " · " + x.reason.message]
      : x.value.issue
        ? [ids[i] + " · " + x.value.issue]
        : [],
  );
  if (!ok.length) {
    tip("");
    return problem(warnings.join(" "));
  }
  profiles = ok;
  all = profiles
    .flatMap((p) => p.repos)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
  source = all;
  originals = false;
  lang = "";
  $("filters").textContent = "Filter";
  $("clock").min = 0;
  edges = [];
  closePanel();
  fit();
  $("home").hidden = $("foot").hidden = true;
  $("tools").hidden = $("bar").hidden = false;
  $("clock").max = Math.max(1, all.length);
  $("play").disabled = $("guide").disabled = $("clock").disabled = !all.length;
  step(all.length);
  history.replaceState(null, "", "#" + ok.map((p) => p.name).join(","));
  tip(
    warnings.join(" ") ||
      (all.length
        ? "Select a building or search Projects."
        : "No public repositories found."),
  );
  $("skip").textContent = "Skip to project list";
  $("skip").href = "#list";
  $("list").focus({ preventScroll: true });
  if (warnings.length) projects();
  else if (all.length && !reduce) construct();
}
$("enter").onsubmit = (e) => {
  e.preventDefault();
  load($("names").value);
};
$("sample").onclick = () => load("octocat");
$("logo").onclick = () => {
  job++;
  stop();
  closePanel();
  fit();
  profiles = [];
  $("story").hidden = true;
  all = [];
  $("home").hidden = false;
  $("names").value = "";
  clearError();
  $("skip").textContent = "Skip to profile entry";
  $("skip").href = "#names";
  $("names").focus();
  $("bar").hidden = $("tools").hidden = true;
  $("info").textContent = "";
  history.replaceState(null, "", location.pathname);
  tip("");
};
$("add").onclick = () => {
  show(
    '<h2>Edit profiles</h2><p>Separate up to five public usernames with commas. Remove a name to leave its system out.</p><form id=edit><input aria-label="Profiles" id=ids required value="' +
      profiles.map((p) => p.name).join(", ") +
      '"><button class=go>Explore</button></form>',
  );
  $("ids").oninput = clearError;
  $("edit").onsubmit = (e) => {
    e.preventDefault();
    load($("ids").value);
  };
};
function projects() {
  stop();
  show(
    "<h2>Public projects</h2>" +
      warnings.map((w) => "<p>" + esc(w) + "</p>").join("") +
      profiles
        .map(
          (p) =>
            '<a target=_blank rel=noopener href="https://github.com/' +
            p.name +
            '">' +
            p.name +
            "</a> · " +
            p.repos.length +
            " <small>read " +
            p.when +
            "</small><br>",
        )
        .join("") +
      '<p>Oldest first. The timeline uses creation dates of projects still visible today. All other details are current snapshots.</p><div><input id=search aria-label="Search projects" placeholder="Project, building, language or owner"></form><small role=status id=matches></small><div id=results></div>',
  );
  function filter() {
    let q = $("search").value.toLowerCase();
    $("results").innerHTML =
      all
        .map((r, i) =>
          (r.full_name + " " + building(r) + " " + (r.language || ""))
            .toLowerCase()
            .includes(q)
            ? '<button class=item data-i="' +
              i +
              '">' +
              esc(r.full_name) +
              "<br><small>" +
              building(r) +
              " · " +
              day(r) +
              " · " +
              esc(r.language || "Unclassified") +
              (r.fork ? " · Fork" : "") +
              "</small></button>"
            : "",
        )
        .join("") || "No matches. Try a shorter name or clear the search.";
    $("matches").textContent =
      $("results").childElementCount + " of " + all.length + " projects";
  }
  $("search").oninput = filter;
  filter();
}
$("list").onclick = projects;
$("content").onclick = (e) => {
  let b = e.target.closest("[data-i]");
  if (b) {
    $("modal").close();
    inspect(all[b.dataset.i]);
  }
};
function panel(html) {
  $("focus").hidden = false;
  $("focus").innerHTML =
    '<button class=close id=back aria-label="Back to city">✕</button>' + html;
  $("back").onclick = () => {
    stop();
    closePanel();
  };
}
function inspect(r, tour = false) {
  if (!tour) stop();
  let from = { dx, dy, zoom, target };
  if (!view) view = from;
  fit();
  zoom = 1;
  hover = null;
  city = null;
  origin = points.find((p) => p.repo === r);
  selected = r;
  travel = performance.now();
  let i = all.indexOf(r);
  if (+$("clock").value <= i) step(i + 1);
  tip("");
  points = [];
  paintTown();
  let marker = points.find((q) => q.repo === r);
  if (marker) {
    let k = clamp((mobile() ? 39 : 70) / marker.r, 1.12, 9);
    zoom = target = k;
    dx = W * (mobile() ? 0.5 : 0.39) - (W / 2 + (marker.x - W / 2) * k);
    dy =
      H * (mobile() ? 0.32 : 0.49) -
      (H / 2 + ((marker.y + marker.bottom) / 2 - H / 2) * k);
  }
  if (marker && !reduce)
    flight = { x: dx, y: dy, z: target, start: performance.now(), from };
  let owner = profiles.find((p) => p.name === r.owner.login);
  panel(
    "<small class=tag>" +
      esc(r.owner.login) +
      " / " +
      (r.fork ? "Fork" : r.archived ? "Archived" : "Project") +
      "</small><h2>" +
      esc(r.name) +
      "</h2><small>" +
      building(r) +
      " · illustrated from project metadata</small><p>" +
      esc(r.description || "The owner hasn’t added a description.") +
      "</p><p>Created " +
      day(r) +
      "<br>" +
      esc(r.language || "Language unavailable") +
      " · " +
      r.stargazers_count +
      " stars · " +
      r.forks_count +
      " forks<br>" +
      r.size.toLocaleString() +
      " KB · snapshot " +
      owner.when +
      '</p><div class="row wrap"><button class=go id=land>Browse files</button><a target=_blank rel=noopener href="' +
      githubLink(r.html_url) +
      '">GitHub →</a></div><button id=more class=plain>Languages & contributors</button>',
  );
  $("focus").scrollTop = 0;
  $("focus").setAttribute("aria-label", r.full_name + " · " + building(r));
  if (!tour) $("focus").focus({ preventScroll: true });
  $("land").insertAdjacentHTML(
    "beforebegin",
    "<button id=enterRoom>Enter building</button>",
  );
  $("enterRoom").onclick = () => window.visitStreet(r, true);
  $("land").onclick = () => land(r);
  $("more").onclick = async () => {
    stop();
    show("<h2>Reading GitHub…</h2>");
    let [l, c] = await Promise.allSettled(
      ["languages", "contributors?per_page=30"].map((k) =>
        api("repos/" + r.full_name + "/" + k),
      ),
    );
    if (selected !== r || !$("modal").open) return;
    let langs = Object.entries(l.value || {}),
      total = langs.reduce((a, b) => a + b[1], 0);
    $("content").innerHTML =
      "<h2>" +
      esc(r.name) +
      "</h2><p>Share of code by bytes</p>" +
      (langs
        .map(([k, v]) => esc(k) + " · " + ((100 * v) / total).toFixed(1) + "%")
        .join("<br>") || esc(l.reason?.message || "No breakdown available")) +
      "<p>Up to 30 public contributors</p>" +
      (c.value
        ?.map(
          (u) =>
            '<a target=_blank rel="noopener noreferrer" href="' +
            githubLink(u.html_url) +
            '">' +
            esc(u.login) +
            "</a> · " +
            u.contributions,
        )
        .join("<br>") || esc(c.reason?.message || "No contributors returned"));
  };
}
$("guide").onclick = () => {
  stop();
  closePanel();
  if (!+$("clock").value) step(all.length);
  window.runCityTour(all.slice(0, +$("clock").value));
};
$("links").onclick = async () => {
  stop();
  if (profiles.length < 2) {
    $("add").click();
    return;
  }
  let ver = job,
    scan = profiles.flatMap((p) =>
      p.repos
        .filter((r) => !r.fork)
        .slice()
        .sort((a, b) => b.pushed_at?.localeCompare(a.pushed_at))
        .slice(0, 3),
    );
  show(
    "<h2>Connections</h2><p id=scan>Checking recent shared work…</p><div id=proof></div>",
  );
  let langs = profiles.map(
    (p) => new Set(p.repos.map((r) => r.language).filter(Boolean)),
  );
  let shared = [...new Set(langs.flatMap((s) => [...s]))].filter(
    (l) => langs.filter((s) => s.has(l)).length > 1,
  );
  $("proof").innerHTML =
    "<p>Languages used by at least two profiles<br>" +
    esc(shared.join(", ") || "None found") +
    "</p>";
  let contributorSets = new Map();
  let found = [],
    checked = 0;
  for (let r of scan) {
    if (ver !== job || !$("scan") || !$("modal").open) return;
    try {
      let a = await api("repos/" + r.full_name + "/contributors?per_page=100");
      contributorSets.set(r, a);
      checked++;
      profiles.forEach((p, from) => {
        if (p.name !== r.owner.login && a.some((u) => u.login === p.name))
          found.push({ repo: r, from });
      });
    } catch (e) {
      if (e.message.includes("limit")) break;
    }
  }
  if (ver !== job || !$("scan")) return;
  found.push(...sharedRailways(contributorSets, profiles));
  edges = found;
  if (originals || lang) filterView(false, "");
  step(all.length);
  closePanel();
  fit();
  $("scan").textContent =
    "Checked " +
    checked +
    " of " +
    scan.length +
    " selected projects. Up to 3 recently pushed non-forks per owner and 100 contributors each. " +
    (found.length
      ? "Railways show direct or shared contributions."
      : "No joint work verified within this sample.") +
    " " +
    (scan.length - checked) +
    " unavailable.";
  $("proof").innerHTML += found
    .map((e) =>
      e.common
        ? "<p>" +
          esc(e.common) +
          ' contributed to both <a target="_blank" rel="noopener" href="' +
          githubLink(e.other.html_url) +
          '/graphs/contributors">' +
          esc(e.other.full_name) +
          '</a> and <a target="_blank" rel="noopener" href="' +
          githubLink(e.repo.html_url) +
          '/graphs/contributors">' +
          esc(e.repo.full_name) +
          "</a>.</p>"
        : "<p>" +
          profiles[e.from].name +
          ' contributed to <a target=_blank rel="noopener noreferrer" href="' +
          githubLink(e.repo.html_url) +
          '/graphs/contributors">' +
          esc(e.repo.full_name) +
          " →</a></p>",
    )
    .join("");
};
async function land(r) {
  stop();
  tip("Reading the file tree…");
  try {
    let data = await api(
      "repos/" +
        r.full_name +
        "/git/trees/" +
        encodeURIComponent(r.default_branch) +
        "?recursive=1",
    );
    if (selected !== r && window.roomProject !== r) return;
    let files = data.tree
      .filter((f) => f.type === "blob")
      .sort((a, b) => a.path.localeCompare(b.path));
    if (!files.length) return tip("This branch has no visible files.");
    tip("");
    show(
      "<h2>" +
        esc(r.name) +
        "</h2><p>" +
        files.length +
        " files" +
        (data.truncated ? " · partial list" : "") +
        " on " +
        esc(r.default_branch) +
        '</p><div><input id="find" aria-label="Search files" placeholder="Search files and folders"></div><div id="paths"></div>',
    );
    function find() {
      let q = $("find").value.toLowerCase(),
        matches = files.filter((f) => f.path.toLowerCase().includes(q));
      $("paths").innerHTML =
        "<small>Showing " +
        Math.min(150, matches.length) +
        " of " +
        matches.length +
        " matches</small>" +
        matches
          .slice(0, 150)
          .map(
            (f) =>
              '<a class=item target=_blank rel=noopener href="' +
              githubLink(r.html_url) +
              "/blob/" +
              data.sha +
              "/" +
              f.path.split("/").map(encodeURIComponent).join("/") +
              '">' +
              esc(f.path) +
              " <small>" +
              (f.size || 0).toLocaleString() +
              " bytes ↗</small></a>",
          )
          .join("");
    }
    $("find").oninput = find;
    find();
  } catch (e) {
    tip(e.message);
  }
}
let pointed = null;
function download(blob, name) {
  previewFile(blob, name);
}
$("share").onclick = () => {
  stop();
  show(
    '<h2>Export</h2><button id=annual class=go>Create a year recap</button><p>Links reopen the current profiles using fresh public data. Access depends on the site’s sharing settings. The image captures the city without controls.</p><div class="row wrap"><button id=copy>Copy link</button><button id=poster>Save PNG</button><button id=buildFilm>Record city growth</button><button id=video>Record 15 seconds</button></div>',
  );
  $("annual").disabled = !source.length;
  $("annual").onclick = recap;
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      $("copy").textContent = "Copied";
    } catch {
      $("content").append(location.href);
    }
  };
  $("poster").onclick = () => sky.toBlob((b) => download(b, "city.png"));
  $("video").disabled =
    !!recorder || !window.MediaRecorder || !sky.captureStream;
  $("buildFilm").disabled = $("video").disabled || !all.length;
  $("buildFilm").onclick = () => {
    stop();
    closePanel();
    fit();
    step(0);
    $("video").click();
    movieStart = performance.now();
    tip("Recording 15 seconds of city growth. Stay on the map.");
  };
  $("video").onclick = () => {
    let parts = [],
      stream = sky.captureStream(30);
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => parts.push(e.data);
    recorder.onstop = () => {
      download(
        new Blob(parts, { type: recorder.mimeType }),
        "sky." + (recorder.mimeType.includes("mp4") ? "mp4" : "webm"),
      );
      stream.getTracks().forEach((t) => t.stop());
      recorder = null;
      tip("Recording finished");
    };
    recorder.start();
    $("modal").close();
    tip("Recording the city for 15 seconds. Explore freely.");
    setTimeout(() => recorder.stop(), 15000);
  };
};
let audio;
$("audioBtn").onclick = async () => {
  if (!audio) {
    audio = new AudioContext();
    for (let hz of [110, 164.81, 220.4, 329.63]) {
      let osc = audio.createOscillator(),
        g = audio.createGain();
      osc.frequency.value = hz;
      g.gain.value = 0.014;
      osc.connect(g).connect(audio.destination);
      osc.start();
    }
  } else if (audio.state === "running") await audio.suspend();
  else await audio.resume();
  $("audioBtn").setAttribute("aria-pressed", audio.state === "running");
  $("audioBtn").textContent =
    audio.state === "running" ? "Sound on" : "Sound off";
};
$("help").onclick = () => {
  stop();
  show(
    "<h2>Reading the city</h2><p>Each island belongs to one account. Each building opens a public repository. Drag to pan and scroll to zoom. Use Projects or press / to search by project, owner, building or language. Use the arrow keys to pan, + and − to zoom, and Escape to close a project. Pause motion freezes decorative movement.</p><p>Repositories with the same primary language sit near each other. Forks become branch offices and archived projects become museums. Other designs use keywords in names, descriptions and topics. Building height also reflects repository size. These are visual interpretations.</p><p>Rebuild raises the visible buildings in order of project creation. Use Skip build to finish instantly. Connections checks up to three recent non-fork projects per account and their first 100 contributors. Railways mark direct contributions or a contributor listed on both projects. Boats and traffic are decorative.</p><p>This independent app reads up to 500 public projects per profile directly from GitHub. Responses are cached in memory for ten minutes. Private work is excluded. GitHub may limit requests.</p>",
  );
};
$("light").onclick = () => {
  night = !night;
  $("light").textContent = night ? "Day" : "Night";
  document.body.classList.toggle("night", night);
};
function clearError() {
  $("formError")?.remove();
  for (let id of ["names", "ids"]) $(id)?.removeAttribute("aria-invalid");
}
function problem(message) {
  if (profiles.length && !$("modal").open) $("add").click();
  clearError();
  const input = $("modal").open ? $("ids") : $("names");
  if (!input) return tip(message);
  const error = document.createElement("p");
  error.id = "formError";
  error.setAttribute("role", "alert");
  error.textContent = message;
  input.closest("form").after(error);
  input.setAttribute("aria-invalid", "true");
  input.focus();
}
$("names").oninput = clearError;
$("skip").onclick = (e) => {
  e.preventDefault();
  profiles.length ? projects() : $("names").focus();
};
function motionState() {
  $("motion").setAttribute("aria-pressed", String(reduce));
  $("motion").textContent = reduce ? "Resume motion" : "Pause motion";
}
$("motion").onclick = () => {
  reduce = !reduce;
  if (reduce) {
    flight = null;
    stop();
  }
  motionState();
};
motionState();
onkeydown = (e) => {
  if (window.roam?.current || !$("street").hidden || $("saveSheet").open)
    return;
  if (
    $("modal").open ||
    !profiles.length ||
    ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName) ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey
  )
    return;
  if (e.key === "Escape") {
    if (selected) $("back").click();
    else stop();
    return;
  }
  if (e.key === "/" && !e.repeat) {
    e.preventDefault();
    projects();
    return;
  }
  if (e.key === "ArrowLeft") dx += 48;
  if (e.key === "ArrowUp") dy += 48;
  if (e.key === "ArrowRight") dx -= 48;
  if (e.key === "ArrowDown") dy -= 48;
  if (e.key === "+" || e.key === "=") scale(1.2);
  if (e.key === "-") scale(0.8);
};
$("weather").onchange = (e) => {
  weather = Number(e.target.value);
  if ((weather === 1 && !night) || (weather === 2 && night)) $("light").click();
};
$("quick").onclick = () => load("octocat,torvalds");
requestAnimationFrame(frame);
if (
  location.hash.length > 1 &&
  !location.hash.startsWith("#tour/") &&
  !location.hash.startsWith("#walk/") &&
  !["#city", "#list", "#names"].includes(location.hash)
)
  load(location.hash.slice(1));

function sharedRailways(contributorSets, profiles) {
  const found = [];
  const linked = new Set();
  for (const [r, people] of contributorSets)
    for (const [other, others] of contributorSets) {
      const from = profiles.findIndex((p) => p.name === other.owner.login),
        to = profiles.findIndex((p) => p.name === r.owner.login);
      if (from >= to || linked.has(from + "-" + to)) continue;
      const common = people.find(
        (u) =>
          u.login &&
          u.type !== "Bot" &&
          others.some((v) => v.login === u.login),
      );
      if (common) {
        linked.add(from + "-" + to);
        found.push({ from, repo: r, other, common: common.login });
      }
    }
  return found;
}
