/* PixelNest 3D scenes. One renderer and one canvas draw every scene; each scene is
   scissored to its own <div data-stage>. World units: 1 unit = 100 CSS px, so 3D lines up with the page. */
import * as THREE from "three";
import { RoundedBoxGeometry as RBox } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = innerWidth < 781;
const U = 100, FOV = 26;
const { damp, clamp } = THREE.MathUtils;
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- renderer ---------- */
const layer = $("#x3d");
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
let dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75);
renderer.setPixelRatio(dpr);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.autoClear = false;
layer.append(renderer.domElement);
const pm = new THREE.PMREMGenerator(renderer);
const env = pm.fromScene(new RoomEnvironment(), .04).texture;
pm.dispose();

/* ---------- materials and shared shapes (brand greens and violets, one warm accent) ---------- */
const C = { g: "#14c97a", mint: "#9af2cb", v: "#6d4bf2", lilac: "#c2b4ff", w: "#fbfaff", k: "#241a52", c: "#ff8a5c" };
const mats = {};
const mat = (k, o) => mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color: C[k] || k, roughness: .34, metalness: .02, ...o }));
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, typeof m === "string" ? mat(m) : m); o.position.set(x, y, z); return o; };
const group = (...k) => { const g = new THREE.Group(); g.add(...k); return g; };
const seg = mobile ? 18 : 28;
const G = {
  ball: new THREE.SphereGeometry(1, seg + 8, seg), cube: new RBox(1.74, 1.74, 1.6, 5, .5), can: new THREE.CapsuleGeometry(.8, .42, 8, seg),
  bun: new RBox(1.96, 1.5, 1.5, 5, .6), eye: new THREE.SphereGeometry(.25, 18, 14), pupil: new THREE.SphereGeometry(.135, 14, 10),
  smile: new THREE.TorusGeometry(.17, .042, 8, 16, Math.PI), dot: new THREE.SphereGeometry(1, 16, 12), rod: new THREE.CylinderGeometry(1, 1, 1, 18),
  cone: new THREE.ConeGeometry(1, 1, 28), ring: new THREE.TorusGeometry(1, .16, 12, 36), arch: new THREE.TorusGeometry(1.02, .09, 8, 30, Math.PI)
};
const extrude = (d, depth = .3, bevel = .07) => {
  const s = new THREE.Shape(); d(s);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 16 });
  g.center(); return g;
};
const heartG = extrude(s => { s.moveTo(0, -.75); s.bezierCurveTo(-.2, -.55, -1, -.08, -1, .4); s.bezierCurveTo(-1, .9, -.32, 1.08, 0, .66); s.bezierCurveTo(.32, 1.08, 1, .9, 1, .4); s.bezierCurveTo(1, -.08, .2, -.55, 0, -.75); });
const playG = extrude(s => { s.moveTo(-.55, -.7); s.lineTo(.75, 0); s.lineTo(-.55, .7); s.closePath(); }, .3, .12);
const starG = extrude(s => { for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .45 : 1; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); }, .28, .1);
const arrowG = extrude(s => { s.moveTo(-.55, .95); s.lineTo(.75, -.2); s.lineTo(.15, -.26); s.lineTo(.46, -.88); s.lineTo(.14, -1); s.lineTo(-.14, -.38); s.lineTo(-.55, -.72); s.closePath(); }, .22, .08);
const box = (w, h, d, r = .1) => new RBox(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const rod = (r, h, m, x = 0, y = 0, z = 0) => { const o = mesh(G.rod, m, x, y, z); o.scale.set(r, h, r); return o; };
const dot = (r, m, x = 0, y = 0, z = 0) => { const o = mesh(G.dot, m, x, y, z); o.scale.setScalar(r); return o; };

/* ---------- the crew: one helper per job ---------- */
const JOBS = [
  { kind: "cube", c: "g", top: "play" }, { kind: "ball", c: "c", top: "heart" }, { kind: "bun", c: "v", top: "cursor" },
  { kind: "can", c: "lilac", top: "phones" }, { kind: "ball", c: "mint", top: "sprout" }
];
const HEAD = { cube: .87, ball: .98, bun: .75, can: 1.2 };
const topper = (t, h) => {
  const g = new THREE.Group(); g.position.y = h;
  if (t === "play") { const p = mesh(playG, "w", .04, .5); p.scale.setScalar(.5); g.add(p); }
  if (t === "heart") { const p = mesh(heartG, "w", 0, .5); p.scale.setScalar(.42); g.add(p); }
  if (t === "cursor") { const p = mesh(arrowG, "w", .1, .6); p.scale.setScalar(.52); g.add(p); }
  if (t === "sprout") { g.add(rod(.05, .5, "g", 0, .2)); [-1, 1].forEach(s => { const l = mesh(G.dot, "g", s * .27, .5); l.scale.set(.3, .13, .16); l.rotation.z = s * .5; g.add(l); }); }
  if (t === "phones") { const a = mesh(G.arch, "k", 0, -.72); a.scale.set(.86, .86, 1); g.add(a); [-1, 1].forEach(s => { const c = rod(.27, .22, "g", s * .88, -.76); c.rotation.z = Math.PI / 2; g.add(c); }); }
  return g;
};
class Helper {
  constructor(o) {
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    this.body.add(mesh(G[o.kind], o.c));
    const f = this.face = new THREE.Group(), z = { cube: .78, ball: .9, bun: .73, can: .74 }[o.kind], y = o.kind === "can" ? .3 : .16;
    this.eyes = [-.31, .31].map(x => { const e = new THREE.Group(), w = mesh(G.eye, "w"), p = mesh(G.pupil, "k", 0, 0, .15); w.scale.z = .6; e.add(w, p); e.position.set(x, y, 0); e.p = p; f.add(e); return e; });
    const s = mesh(G.smile, o.c === "k" ? "w" : "k", 0, y - .33, .05); s.rotation.z = Math.PI; f.add(s);
    f.position.z = z; this.body.add(f);
    if (o.top) this.body.add(topper(o.top, HEAD[o.kind]));
    this.blink = rnd(.5, 5); this.rx = this.ry = 0;
  }
  look(tx, ty, x, y, dt, k = 1) {
    const dx = tx - x, dy = ty - y;
    this.ry = damp(this.ry, Math.atan2(dx, 5) * .7 * k, 6, dt); this.rx = damp(this.rx, -Math.atan2(dy, 5) * .5 * k, 6, dt);
    this.body.rotation.x = this.rx; this.body.rotation.y = this.ry;
    const l = Math.hypot(dx, dy) || 1, m = Math.min(1, l / 1.5) * .085;
    this.blink -= dt; if (this.blink < -.12) this.blink = rnd(1.8, 5.5);
    const b = this.blink < 0 ? .1 : 1;
    for (const e of this.eyes) { e.p.position.x = damp(e.p.position.x, dx / l * m, 10, dt); e.p.position.y = damp(e.p.position.y, dy / l * m, 10, dt); e.scale.y = b; }
  }
}
const job = (i, c) => new Helper({ ...JOBS[i % 5], ...(c ? { c } : {}) });

/* ---------- stages ---------- */
const mouse = { cx: innerWidth / 2, cy: innerHeight / 2, live: false };
addEventListener("pointermove", e => { mouse.cx = e.clientX; mouse.cy = e.clientY; mouse.live = e.pointerType === "mouse"; }, { passive: true });
document.addEventListener("pointerleave", () => { mouse.live = false; });
const stages = [];
class Stage {
  constructor(sel, init) {
    this.el = $(sel); if (!this.el) return;
    this.scene = new THREE.Scene(); this.scene.environment = env; this.scene.environmentIntensity = .7;
    const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(3, 6, 7); this.scene.add(sun);
    this.cam = new THREE.PerspectiveCamera(FOV, 1, .5, 200);
    this.t = 0; this.w = this.h = 0; this.tick = init(this); stages.push(this);
  }
  measure() {
    const r = this.r = this.el.getBoundingClientRect();
    if (Math.abs(r.width - this.w * U) > .5 || Math.abs(r.height - this.h * U) > .5) {
      this.w = r.width / U; this.h = r.height / U; this.cam.aspect = r.width / Math.max(1, r.height);
      this.cam.position.z = this.h / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)); this.cam.updateProjectionMatrix();
    }
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  }
  at(cx, cy) { return { x: (cx - this.r.left) / U - this.w / 2, y: this.h / 2 - (cy - this.r.top) / U }; }
  slot(el) { const r = el.getBoundingClientRect(), a = this.at(r.left, r.bottom), b = this.at(r.right, r.top); return { l: a.x, b: a.y, r: b.x, t: b.y, w: b.x - a.x, h: b.y - a.y, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  eye() { if (mouse.live) return this.at(mouse.cx, mouse.cy); return { x: Math.sin(this.t * .6) * this.w * .3, y: Math.sin(this.t * .43) * this.h * .25 }; }
}
/* point on a rounded frame, evenly spaced by distance: u is 0..1 clockwise from the top middle */
const framePoint = (u, a, b) => {
  const P = 4 * (a + b), d = ((u % 1 + 1) % 1) * P;
  if (d < a) return [d, b]; if (d < a + 2 * b) return [a, b - (d - a)]; if (d < 3 * a + 2 * b) return [a - (d - a - 2 * b), -b]; if (d < 3 * a + 4 * b) return [-a, -b + (d - 3 * a - 2 * b)]; return [-a + (d - 3 * a - 4 * b), b];
};
const progress = pin => { const r = pin.getBoundingClientRect(), d = r.height - pin.firstElementChild.offsetHeight; return d > 0 ? clamp(-r.top / d, 0, 1) : 0; };
const ease = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const pop = x => x >= 1 ? 1 : x <= 0 ? .001 : 1 - Math.pow(1 - x, 3) * Math.cos(x * 7);

/* ---------- small physics: soft pile of round bodies ---------- */
class Pile {
  constructor(st, slot, list, gap = .075) {
    this.st = st; this.slotEl = slot; this.boxes = []; this.time = 0; this.on = false;
    this.items = list.map((o, i) => {
      const h = o.h; h.root.visible = false; st.scene.add(h.root);
      return { h, i, job: o.job, r0: o.r, r: o.r, x: 0, y: 0, vx: 0, vy: 0, a: rnd(-2, 2), tilt: rnd(-.22, .22), q: 0, z: rnd(-.12, .12), born: i * gap, live: false };
    });
  }
  bounds() { this.s = this.st.slot(this.slotEl); }
  spawn(b) { const s = this.s, m = b.r; b.live = true; b.h.root.visible = true; b.x = clamp(s.x + rnd(-.5, .5) * s.w, s.l + m, Math.max(s.l + m, s.r - m)); b.y = this.near ? s.t - m * .6 : Math.max(this.st.h / 2, s.t) + m + rnd(.2, 1.4); b.t0 = this.time; b.vy = -3; b.vx = rnd(-1, 1); }
  sim(dt) {
    this.time += dt; const s = this.s, I = this.items, n = 3, h = dt / n;
    for (const b of I) if (!b.live && this.time > b.born) this.spawn(b);
    const L = I.filter(b => b.live), p = mouse.live && !reduce ? this.st.at(mouse.cx, mouse.cy) : null;
    for (let k = 0; k < n; k++) {
      for (const b of L) { b.vy -= 20 * h; b.ox = b.x; b.oy = b.y; b.pv = b.vy; b.x += b.vx * h; b.y += b.vy * h; b.hit = false; }
      for (let it = 0; it < 4; it++) {
        for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
          const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r, d2 = dx * dx + dy * dy;
          if (d2 < R * R) { const d = Math.sqrt(d2) || .001, m = (R - d) / d * .5; a.x -= dx * m; a.y -= dy * m; b.x += dx * m; b.y += dy * m; if (dy > 0) b.hit = true; else a.hit = true; }
        }
        for (const b of L) {
          for (const c of this.boxes) {
            const nx = clamp(b.x, c.l, c.r), ny = clamp(b.y, c.b, c.t), dx = b.x - nx, dy = b.y - ny, d = Math.hypot(dx, dy);
            if (d === 0) { b.y = c.t + b.r; b.hit = true; } else if (d < b.r) { b.x += dx / d * (b.r - d); b.y += dy / d * (b.r - d); if (dy > 0) b.hit = true; }
          }
          if (p) { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy), R = b.r + .22; if (d < R && d > .001) { b.x += dx / d * (R - d) * .25; b.y += dy / d * (R - d) * .25; } }
          if (b.x < s.l + b.r) b.x = s.l + b.r; if (b.x > s.r - b.r) b.x = s.r - b.r;
          if (b.y < s.b + b.r) { b.y = s.b + b.r; b.hit = true; }
        }
      }
      for (const b of L) {
        b.vx = clamp((b.x - b.ox) / h, -9, 9); b.vy = clamp((b.y - b.oy) / h, -16, 8);
        if (b.hit) { b.vx *= .94; if (b.pv < -3) { b.vy = -b.pv * .28; b.q = Math.min(.3, -b.pv * .03); } else if (Math.abs(b.vy) < .3) b.vy = 0; }
        b.a -= (b.x - b.ox) / b.r * .8;
      }
    }
  }
  step(dt) {
    this.bounds();
    if (reduce && !this.on) { this.on = true; for (let i = 0; i < 420; i++) this.sim(1 / 60); this.items.forEach(b => b.a = b.tilt); }
    this.on = true; if (!reduce) this.sim(dt);
    const e = this.st.eye(), t = this.time;
    for (const b of this.items) {
      if (!b.live) continue;
      b.a = Math.atan2(Math.sin(b.a), Math.cos(b.a)); if (b.hit) b.a = damp(b.a, b.tilt, 2.2, dt);
      b.q = damp(b.q, 0, 7, dt); const w = b.q * Math.cos(t * 26), z = this.near && !reduce ? b.r * pop((t - b.t0) / .3) : b.r;
      b.h.root.position.set(b.x, b.y - b.q * b.r * .4, b.z); b.h.root.rotation.z = b.a;
      b.h.root.scale.set(z * (1 + w * .5), z * (1 - w), z * (1 + w * .5));
      b.h.look(e.x, e.y, b.x, b.y, dt, .8);
    }
  }
  pick(p) { let best = null, d = 9; for (const b of this.items) if (b.live) { const q = Math.hypot(b.x - p.x, b.y - p.y); if (q < b.r * 1.15 && q < d) { d = q; best = b; } } if (best) { best.vy = 7; best.vx = rnd(-1.5, 1.5); best.y += .05; } return best; }
}

/* ---------- 1. hero: an arch of tiles, with the crew peeking up ---------- */
const PATHS = {
  heart: "M12 20C5 15 3 12 3 8.7A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.7C21 12 19 15 12 20z", play: "M8 5.2v13.6a1 1 0 0 0 1.6.8l10-6.8a1 1 0 0 0 0-1.6l-10-6.8A1 1 0 0 0 8 5.2z",
  chat: "M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z", bars: "M4 13h4v7H4zM10 9h4v11h-4zM16 4h4v16h-4z",
  star: "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z", cursor: "M6 3l13 10.5-6 .7 3 6.2-2.7 1.2-3-6.2L6 19z",
  cam: "M8.5 5h7l1.6 2.5H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.500a2 2 0 0 1 2-2h2.900zM12 9.300a4.300 4.300 0 1 0 0 8.600 4.300 4.300 0 0 0 0-8.600z",
  bag: "M7 8V7a5 5 0 0 1 10 0v1h3l1 13H3L4 8zm2 0h6V7a3 3 0 0 0-6 0z", pin: "M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"
};
const face = (icon, bg, fg) => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, 256, 256); x.fillStyle = fg;
  if (icon === "code") { x.strokeStyle = fg; x.lineWidth = 20; x.lineCap = x.lineJoin = "round"; x.stroke(new Path2D("M92 84L52 128l40 44M164 84l40 44-40 44M142 72l-28 112")); }
  else { x.translate(56, 56); x.scale(6, 6); x.fill(new Path2D(PATHS[icon]), "evenodd"); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
new Stage("#st-hero", st => {
  const skin = [["heart", "c", "w"], ["code", "k", "mint"], ["play", "g", "w"], ["star", "w", "v"], ["chat", "v", "w"], ["bars", "mint", "k"], ["cam", "lilac", "k"], ["cursor", "w", "g"], ["bag", "g", "w"], ["pin", "k", "c"]];
  const geo = new RBox(.92, .92, .2, 5, .1), n = mobile ? 17 : 30;
  const sm = skin.map(([i, b, f]) => { const s = mat(b), m = new THREE.MeshStandardMaterial({ map: face(i, C[b], C[f]), roughness: .34 }); return [s, s, s, s, m, m]; });
  const tiles = Array.from({ length: n }, (_, i) => { const o = new THREE.Mesh(geo, sm[i % sm.length]); st.scene.add(o); return { o, k: 0 }; });
  const peek = (mobile ? [0, 2, 4] : [3, 0, 2, 1, 4]).map((j, i) => { const h = job(j); st.scene.add(h.root); return { h, i, up: 0 }; });
  return dt => {
    const W = st.w, H = st.h, t = st.t, e = st.eye(), sc = clamp(scrollY / innerHeight, 0, 1);
    const size = mobile ? clamp(W * .2, .68, 1) : clamp(W * .078, .5, 1.12), rx = mobile ? W * .7 : W * .47, ry = mobile ? W * .8 : H * .66, cy = H / 2 - ry - size * .86;
    tiles.forEach((d, i) => {
      const u = ((i / n + t * .018 + sc * .22) % 1 + 1) % 1, a = Math.PI * (1.12 - u * 1.24), born = pop((t - .1 - i * .03) / .9);
      const x = Math.cos(a) * rx, y = cy + Math.sin(a) * ry + sc * 1.2, top = Math.exp(-Math.pow((u - .5) * 15, 2)), near = mouse.live ? Math.exp(-((x - e.x) ** 2 + (y - e.y) ** 2) * 1.3) : 0;
      d.k = damp(d.k, Math.max(top, near), 8, dt);
      d.o.position.set(x, y + 0, d.k * .8); d.o.rotation.set(0, .95 * (1 - d.k), (a - Math.PI / 2) * (1 - d.k * .8), "ZYX"); d.o.scale.setScalar(size * born * (1 + d.k * .18));
    });
    const r = mobile ? clamp(W * .108, .36, .5) : clamp(Math.min(W * .05, H * .085), .4, .7), sp = mobile ? W / 3.3 : r * 2.5;
    peek.forEach(p => {
      p.up = damp(p.up, t > .9 + p.i * .14 ? 1 : 0, 5, dt);
      const x = (p.i - (peek.length - 1) / 2) * sp, y = -H / 2 - r * 1.3 + p.up * r * ((mobile ? 2.3 : 1.5) + (p.i % 2) * .22) + Math.sin(t * 1.6 + p.i * 1.4) * .05 - sc * 1.5;
      p.h.root.position.set(x, y, .6); p.h.root.scale.setScalar(r); p.h.root.rotation.z = Math.sin(t * 1.1 + p.i) * .06; p.h.look(e.x, mouse.live ? e.y : H * .3, x, y, dt);
    });
  };
});

/* ---------- 2. services: a ring of objects that opens with the scroll ---------- */
const THINGS = [
  ["Reels editing", () => { const c = rod(.85, .34, "g"); c.rotation.x = Math.PI / 2; const p = mesh(playG, "w", .06, 0, .24); p.scale.setScalar(.52); return group(c, p); }],
  ["Business websites", () => group(mesh(box(1.9, 1.35, .18, .12), "w"), mesh(box(1.9, .3, .22, .1), "v", 0, .53), mesh(box(1.5, .34, .1, .05), "g", 0, .1, .1), mesh(box(.65, .3, .1, .05), "lilac", -.42, -.38, .1), mesh(box(.65, .3, .1, .05), "lilac", .42, -.38, .1))],
  ["Likes and followers", () => mesh(heartG, "c")],
  ["Comments and message replies", () => { const t = mesh(G.cone, "v", -.45, -.66); t.scale.set(.24, .55, .24); t.rotation.z = 2.7; return group(mesh(box(1.8, 1.2, .5, .25), "v"), t, ...[-.42, 0, .42].map(x => dot(.13, "w", x, 0, .27))); }],
  ["Monthly growth reports", () => group(mesh(box(1.8, .16, .7, .06), "k", 0, -.75), ...[.5, .95, 1.5].map((h, i) => mesh(box(.42, h, .42, .1), ["lilac", "v", "g"][i], (i - 1) * .55, h / 2 - .67)))],
  ["Photo and video shoots", () => { const a = rod(.46, .3, "w", 0, -.05, .4), b = rod(.33, .34, "k", 0, -.05, .43); a.rotation.x = b.rotation.x = Math.PI / 2; return group(mesh(box(1.8, 1.2, .6, .2), "g"), mesh(box(.7, .3, .5, .1), "k", 0, .68), a, b, dot(.09, "c", .68, .38, .3)); }],
  ["Online stores", () => { const h = mesh(G.arch, "k", 0, .55); h.scale.set(.4, .5, .7); return group(mesh(box(1.4, 1.3, .7, .14), "lilac"), h, ...[-.22, .22].map(x => dot(.09, "k", x, .15, .36))); }],
  ["Google Maps setup", () => { const c = mesh(G.cone, "c", 0, -.55); c.scale.set(.52, 1.15, .52); c.rotation.x = Math.PI; return group(dot(.66, "c", 0, .3), c, dot(.27, "w", 0, .34, .48)); }],
  ["Post and carousel design", () => { const a = mesh(box(1.15, 1.15, .14, .14), "v", .28, .22, -.2), b = mesh(box(1.15, 1.15, .14, .14), "mint", 0, 0, 0), h = mesh(heartG, "w", 0, 0, .12); h.scale.setScalar(.3); a.rotation.z = -.16; return group(a, b, h); }],
  ["Landing pages", () => mesh(arrowG, "lilac")],
  ["Page and profile setup", () => { const l = mesh(box(.95, 1.8, .16, .15), "k"), s = mesh(box(.82, 1.6, .06, .08), "g", 0, 0, .08); return group(l, s, dot(.17, "w", 0, .4, .1), mesh(box(.5, .1, .05, .03), "w", 0, .05, .12), mesh(box(.6, .4, .05, .04), "mint", 0, -.4, .12)); }],
  ["Ads and promotions", () => { const c = mesh(G.cone, "v", .2, 0); c.scale.set(.68, 1.3, .68); c.rotation.z = Math.PI / 2; const h = rod(.14, .6, "k", -.05, -.5); h.rotation.z = .25; return group(c, h, dot(.24, "w", -.45, 0)); }],
  ["Content calendar", () => group(mesh(box(1.5, 1.4, .26, .15), "w"), mesh(box(1.5, .42, .3, .12), "c", 0, .5), ...[0, 1, 2, 3, 4, 5].map(i => mesh(box(.28, .24, .08, .04), i === 4 ? "g" : "lilac", (i % 3 - 1) * .42, i < 3 ? .04 : -.36, .14)))],
  ["Five-star branding", () => mesh(starG, "mint")]
];
new Stage("#st-pick", st => {
  const pin = $("#pickPin"), cap = $("#pickCap"), head = $("#pickHead"), ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const portrait = innerWidth < innerHeight * .8, it = THINGS.slice(0, portrait ? 12 : 14).map(([name, f], i) => { const o = f(), g = new THREE.Group(); g.add(o); st.scene.add(g); return { g, name, i, k: 0, ph: i * 1.9 }; });
  let hot = null, held = 0;
  const hit = (cx, cy) => { v2.set((cx - st.r.left) / st.r.width * 2 - 1, -((cy - st.r.top) / st.r.height) * 2 + 1); ray.setFromCamera(v2, st.cam); let o = (ray.intersectObjects(it.map(x => x.g), true)[0] || {}).object; while (o && !it.some(x => x.g === o)) o = o.parent; return it.find(x => x.g === o) || null; };
  const set = x => { if (x === hot) return; hot = x; if (x) cap.textContent = x.name; st.el.parentElement.style.cursor = x ? "pointer" : ""; };
  st.el.parentElement.addEventListener("pointerdown", e => { const x = hit(e.clientX, e.clientY); if (x) { hot = null; set(x); held = 2.5; } });
  return dt => {
    const p = reduce ? .5 : progress(pin), W = st.w, H = st.h, t = st.t;
    const open = ease(p / .42), out = ease((p - .78) / .22), pre = clamp(1 - st.r.top / innerHeight, 0, 1);
    const size = portrait ? clamp(W * .088, .3, .5) : clamp(Math.min(W, H * 1.5) * .046, .27, .52);
    const rx = (W / 2 - size * 1.5) * (.42 + .52 * open) * (1 + out * .9), ry = (H / 2 - size * 1.35 - .3) * (.45 + .52 * open) * (1 + out * .9);
    if (mouse.live && held <= 0) set(hit(mouse.cx, mouse.cy)); held -= dt;
    it.forEach(x => {
      let fx, fy; const a = x.i / it.length * Math.PI * 2 + (reduce ? 0 : t * .07) + (1 - open) * 2.6 + p * .7; x.k = damp(x.k, x === hot ? 1 : 0, 9, dt);
      if (portrait) { [fx, fy] = framePoint(-a / Math.PI / 2, W / 2 - size * 1.02, H / 2 - size * 1.15 - .36); const m = (.3 + .7 * open) * (1 + out * .9); fx *= m; fy = fy * m - .34; const c = Math.min(1, (Math.abs(fx) / (W / 2)) ** 6 + (Math.abs(fy + .34) / (H / 2)) ** 10); fx *= 1 - c * .05; }
      else { fx = Math.cos(a) * rx; fy = Math.sin(a) * ry - .25; }
      x.g.position.set(fx, fy + (reduce ? 0 : Math.sin(t * 1.3 + x.ph) * .06), Math.sin(a * 2) * .3 + x.k);
      x.g.rotation.set(reduce ? .1 : Math.sin(t * .7 + x.ph) * .22 + .1, reduce ? -.3 : Math.sin(t * .6 + x.ph) * .5 + (1 - open) * 4 + x.k * Math.sin(t * 5) * .3, Math.sin(x.ph) * .2);
      x.g.scale.setScalar(size * ease(pre * 1.6) * (1 + x.k * .35));
    });
    const s = .72 + .28 * open; head.style.transform = "scale(" + (s * (1 + out * .06)).toFixed(3) + ")"; head.style.opacity = clamp(open * 2.2, 0, 1).toFixed(2);
  };
});

/* ---------- 3. crew: they rain down and pile up, one steps forward ---------- */
new Stage("#st-crew", st => {
  const n = mobile ? 15 : 30, feat = JOBS.map((_, i) => { const h = job(i); h.root.visible = false; st.scene.add(h.root); return h; }), slot = $("#crewSlot");
  const shades = [["g", "mint"], ["c", "w"], ["v", "k"], ["lilac", "w"], ["mint", "g"]];
  const pile = new Pile(st, $("#crewPile"), Array.from({ length: n }, (_, i) => ({ h: job(i, shades[i % 5][i % 3 ? 0 : 1]), job: i % 5, r: rnd(.34, .56) * (mobile ? .72 : 1) })));
  let cur = 0, k = 0;
  addEventListener("x:crew", e => { cur = e.detail; k = 0; });
  st.el.parentElement.addEventListener("pointerdown", e => { if (e.target.closest("button,a")) return; const b = pile.pick(st.at(e.clientX, e.clientY)); if (b) window.__pnCrew(b.job); });
  return dt => {
    if (st.r.top < innerHeight * .6) {
      const s = st.slot($("#crewPile")), area = s.w * s.h; /* fill about 40% of the space whatever the screen size */
      const f = clamp(Math.sqrt(area * .4 / (n * Math.PI * .2)), .55, 1.5) * (mobile ? 1.15 : 1); pile.items.forEach(b => b.r = b.r0 * f); pile.step(dt);
    }
    k += dt; const s = st.slot(slot), r = Math.min(s.h * .3, s.w * .4), e = st.eye();
    feat.forEach((h, i) => { h.root.visible = i === cur; if (i !== cur) return; const j = reduce ? 0 : Math.abs(Math.sin(Math.min(k, 1) * Math.PI)) * .25 * Math.exp(-k); h.root.position.set(s.x, s.b + r * 1.05 + j + (reduce ? 0 : Math.sin(st.t * 1.8) * .04), .8); h.root.scale.setScalar(r * (reduce ? 1 : pop(k / .7))); h.root.rotation.y = reduce ? 0 : (1 - ease(k / .8)) * -4; h.look(e.x, e.y, s.x, s.y, dt); });
  };
});

/* ---------- 4. prices: bigger plan, bigger crew ---------- */
new Stage("#st-price", st => {
  const tones = ["w", "mint", "g", "c", "lilac", "k"], counts = mobile ? [1, 4, 9] : [1, 4, 12]; let q = 0;
  const piles = [...document.querySelectorAll("#priceRow .x-slot")].map((el, i) => new Pile(st, el, Array.from({ length: counts[i] }, (_, j) => ({ h: job(q, tones[q++ % 6]), r: (j % 3 ? .38 : .47) * (i === 0 ? 1.25 : 1) * (mobile ? .84 : 1) })), .14));
  st.el.parentElement.addEventListener("pointerdown", e => { if (!e.target.closest("a,button")) piles.forEach(p => p.pick(st.at(e.clientX, e.clientY))); });
  /* phones: the plans are stacked, so each pile drops inside its own plan once it is on screen */
  if (mobile) piles.forEach(p => p.near = true);
  return dt => { if (mobile) piles.forEach(p => { if (p.on || p.slotEl.getBoundingClientRect().top < innerHeight * .8) p.step(dt); }); else if (st.r.top < innerHeight * .55) piles.forEach(p => p.step(dt)); };
});

/* ---------- 5. questions: one helper answers by nodding or shaking ---------- */
new Stage("#st-faq", st => {
  const h = new Helper({ kind: "bun", c: "v", top: "sprout" }), slot = $("#faqSlot"); st.scene.add(h.root); let mood = "no", k = 9;
  addEventListener("x:faq", e => { mood = e.detail; k = 0; });
  return dt => {
    k += dt; const s = st.slot(slot), r = Math.min(s.h * .3, s.w * .4), e = st.eye(), f = reduce ? 0 : Math.exp(-k * 1.7);
    h.root.position.set(s.x, s.y - r * .1 + (reduce ? 0 : Math.sin(st.t * 1.7) * .06), 0); h.root.scale.setScalar(r * (1 + f * .06 * Math.sin(k * 18)));
    h.look(e.x, e.y, s.x, s.y, dt); h.root.rotation.set(mood === "yes" ? Math.sin(k * 11) * .42 * f : 0, mood === "no" ? Math.sin(k * 11) * .75 * f : 0, mood === "wait" ? Math.sin(k * 6) * .3 * f : 0);
  };
});

/* ---------- 6. finale: the crew lands on the name ---------- */
new Stage("#st-end", st => {
  const slot = $("#endSlot"), word = new THREE.Group(), L = []; st.scene.add(word); let ready = false, W0 = 1, H0 = 1, k = 0;
  const pile = new Pile(st, $("#endPile"), Array.from({ length: mobile ? 11 : 18 }, (_, i) => ({ h: job(i, ["g", "c", "k", "lilac", "mint", "w", "v"][i % 7]), r: 1 })), .11);
  new FontLoader().load("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/fonts/helvetiker_bold.typeface.json", font => {
    let x = 0, row = 0; W0 = 0; [..."PixelNest"].forEach((ch, i) => {
      if (mobile && i === 5) { W0 = x - .07; x = 0; L.forEach(l => { l.m.position.y = l.y = 1.12; }); row = 1; }
      const g = new TextGeometry(ch, { font, size: 1, depth: .3, curveSegments: mobile ? 5 : 9, bevelEnabled: true, bevelThickness: .09, bevelSize: .045, bevelSegments: 4 });
      g.computeBoundingBox(); const b = g.boundingBox, m = mesh(g, i < 5 ? "g" : "v", x - b.min.x, 0); word.add(m); L.push({ m, row, y: 0, l: x, r: x + b.max.x - b.min.x, t: b.max.y }); x += b.max.x - b.min.x + .07;
    }); const w1 = x - .07; if (row) { const o = (W0 - w1) / 2; L.filter(l => l.row).forEach(l => { l.l += o; l.r += o; l.m.position.x += o; }); W0 = Math.max(W0, w1); } else W0 = w1; H0 = Math.max(...L.map(l => l.y + l.t)); ready = true;
  });
  st.el.parentElement.addEventListener("pointerdown", e => { if (!e.target.closest("a")) pile.pick(st.at(e.clientX, e.clientY)); });
  return dt => {
    if (!ready || st.r.top > innerHeight * .6) { word.visible = false; return; }
    word.visible = true; k += dt; const s = st.slot(slot), z = Math.min(s.w / W0, s.h / H0), x0 = s.x - W0 * z / 2, y0 = s.b + .06;
    word.position.set(x0, y0, -.15 * z); word.scale.setScalar(z);
    L.forEach((l, i) => { const p = reduce ? 1 : pop((k - i * .06) / .8); l.m.scale.set(1, p, 1); });
    pile.boxes = L.map(l => ({ l: x0 + l.l * z, r: x0 + l.r * z, b: y0 - 2, t: y0 + (l.y + l.t) * z }));
    const r = clamp(z * .24, mobile ? .24 : .16, .5); pile.items.forEach((b, i) => b.r = r * (.8 + (i % 4) * .13));
    if (k > .7 || reduce) pile.step(dt);
  };
});

/* ---------- main loop ---------- */
let vw = 0, vh = 0, last = 0, slow = 0, n = 0, level = 0, dead = false;
const tall = document.createElement("i"); tall.style.cssText = "position:absolute;top:0;width:0;height:100lvh;visibility:hidden"; layer.append(tall);
const fit = () => { const w = root.clientWidth, h = mobile ? Math.max(innerHeight, tall.offsetHeight) : innerHeight; if (w === vw && h === vh) return; vw = w; vh = h; renderer.setSize(w, h); };
const frame = dt => {
  fit(); renderer.domElement.style.transform = "translate3d(0," + scrollY + "px,0)";
  renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(true);
  for (const s of stages) {
    if (!s.measure()) continue;
    s.t += dt; s.tick(dt); const y = vh - s.r.bottom;
    renderer.setViewport(s.r.left, y, s.r.width, s.r.height); renderer.setScissor(s.r.left, y, s.r.width, s.r.height); renderer.clearDepth(); renderer.render(s.scene, s.cam);
  }
};
const die = () => { dead = true; root.classList.remove("has3d"); layer.replaceChildren(); };
renderer.domElement.addEventListener("webglcontextlost", die);
const loop = t => {
  if (dead) return; requestAnimationFrame(loop); if (document.hidden) { last = t; return; }
  const raw = (t - last) / 1000; last = t; frame(Math.min(raw, .034));
  /* if the device struggles, draw fewer pixels */
  if (raw < .4 && level < 2) { n++; slow += raw; if (n === 80) { if (slow / n > .027) { level++; dpr = Math.max(.8, dpr * .7); renderer.setPixelRatio(dpr); vw = 0; } n = slow = 0; } }
};
if (reduce) {
  let q = 0; const draw = () => { if (!q && !dead) q = requestAnimationFrame(() => { q = 0; for (const s of stages) s.t = Math.max(s.t, 30); frame(.5); }); };
  ["scroll", "resize", "x:crew", "x:faq", "load"].forEach(e => addEventListener(e, draw, { passive: true })); draw(); setTimeout(draw, 1500);
} else requestAnimationFrame(t => { last = t; loop(t); });
