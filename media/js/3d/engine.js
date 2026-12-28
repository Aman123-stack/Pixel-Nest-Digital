/* PixelNest 3D engine: one renderer and one canvas draw every scene. Each scene is scissored to its own
   stage element. World units: 1 unit = 100 CSS px, so 3D lines up with the page. */
import * as THREE from "three";
import { RoundedBoxGeometry as RBox } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export const root = document.documentElement;
export const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const mobile = innerWidth < 781;
export const U = 100, FOV = 26;
export const { damp, clamp } = THREE.MathUtils;
export const $ = s => document.querySelector(s);
export const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- renderer ---------- */
export const layer = $("#x3d");
export const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
export let dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75);
renderer.setPixelRatio(dpr);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.autoClear = false;
layer.append(renderer.domElement);
const pm = new THREE.PMREMGenerator(renderer);
export const env = pm.fromScene(new RoomEnvironment(), .04).texture;
/* a dark photo studio: black room, tall strip lights. Gives metal and glass long clean reflections */
export const studioEnv = (() => {
  const s = new THREE.Scene(), add = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(0x0b0a0d);
  add("#ffb067", 9, 2.2, 9, -7, 3, 3); add("#fff1dd", 11, 7, 1.6, 0, 8, 2); add("#7fbcff", 7, 1.4, 9, 8, 2, -3); add("#ff7a2a", 5, 8, 1, 0, -2, -9); add("#ffffff", 5, .8, 6, 5, 3, 7); add("#ffd9b0", 2.2, 9, 5, 0, 2, 10);
  return pm.fromScene(s, .02).texture;
})();
pm.dispose();

/* ---------- palette, materials and shared shapes ---------- */
export const C = { g: "#17b978", mint: "#a8f0cd", v: "#2f4dff", lilac: "#cbbcff", w: "#fffaf2", k: "#141a4a", c: "#ff6a1f", y: "#ffcb3d", s: "#7cc8ff", p: "#ff86a8", u: "#7a52f4" };
export const mats = {};
export const mat = (k, o) => mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color: C[k] || k, roughness: .34, metalness: .02, ...o }));
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, typeof m === "string" ? mat(m) : m); o.position.set(x, y, z); return o; };
export const group = (...k) => { const g = new THREE.Group(); g.add(...k); return g; };
export const seg = mobile ? 18 : 28;
export const G = {
  ball: new THREE.SphereGeometry(1, seg + 8, seg), cube: new RBox(1.74, 1.74, 1.6, 5, .5), can: new THREE.CapsuleGeometry(.8, .42, 8, seg),
  bun: new RBox(1.96, 1.5, 1.5, 5, .6), eye: new THREE.SphereGeometry(.25, 18, 14), pupil: new THREE.SphereGeometry(.135, 14, 10),
  smile: new THREE.TorusGeometry(.17, .042, 8, 16, Math.PI), dot: new THREE.SphereGeometry(1, 16, 12), rod: new THREE.CylinderGeometry(1, 1, 1, 18),
  cone: new THREE.ConeGeometry(1, 1, 28), ring: new THREE.TorusGeometry(1, .16, 12, 36), arch: new THREE.TorusGeometry(1.02, .09, 8, 30, Math.PI)
};
export const extrude = (d, depth = .3, bevel = .07) => {
  const s = new THREE.Shape(); d(s);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 16 });
  g.center(); return g;
};
export const heartG = extrude(s => { s.moveTo(0, -.75); s.bezierCurveTo(-.2, -.55, -1, -.08, -1, .4); s.bezierCurveTo(-1, .9, -.32, 1.08, 0, .66); s.bezierCurveTo(.32, 1.08, 1, .9, 1, .4); s.bezierCurveTo(1, -.08, .2, -.55, 0, -.75); });
export const playG = extrude(s => { s.moveTo(-.55, -.7); s.lineTo(.75, 0); s.lineTo(-.55, .7); s.closePath(); }, .3, .12);
export const starG = extrude(s => { for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .45 : 1; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); }, .28, .1);
export const arrowG = extrude(s => { s.moveTo(-.55, .95); s.lineTo(.75, -.2); s.lineTo(.15, -.26); s.lineTo(.46, -.88); s.lineTo(.14, -1); s.lineTo(-.14, -.38); s.lineTo(-.55, -.72); s.closePath(); }, .22, .08);
export const box = (w, h, d, r = .1) => new RBox(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const rod = (r, h, m, x = 0, y = 0, z = 0) => { const o = mesh(G.rod, m, x, y, z); o.scale.set(r, h, r); return o; };
export const dot = (r, m, x = 0, y = 0, z = 0) => { const o = mesh(G.dot, m, x, y, z); o.scale.setScalar(r); return o; };

/* ---------- stages ---------- */
export const mouse = { cx: innerWidth / 2, cy: innerHeight / 2, live: false };
addEventListener("pointermove", e => { mouse.cx = e.clientX; mouse.cy = e.clientY; mouse.live = e.pointerType === "mouse"; }, { passive: true });
document.addEventListener("pointerleave", () => { mouse.live = false; });
export const stages = [];
/* every scene shares one light set-up, so each material is prepared for the graphics card only once.
   A warm sun in front, and a cool light from behind separates the characters from bright backgrounds */
export const litScene = () => {
  const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = .62;
  const sun = new THREE.DirectionalLight(0xfff1e0, 2.1); sun.position.set(3, 6, 7); const rim = new THREE.DirectionalLight(0xbfd0ff, 1.5); rim.position.set(-5, 3, -4); s.add(sun, rim); return s;
};
export class Stage {
  constructor(sel, init) {
    this.el = $(sel); if (!this.el) return;
    this.scene = litScene();
    this.cam = new THREE.PerspectiveCamera(FOV, 1, .5, 200);
    this.t = 0; this.w = this.h = 0; this.init = init; stages.push(this);
  }
  ready() { if (!this.tick) { this.tick = this.init(this); this.scene.updateMatrixWorld(); } }
  measure() {
    const r = this.r = this.el.getBoundingClientRect();
    if (Math.abs(r.width - this.w * U) > .5 || Math.abs(r.height - this.h * U) > .5) {
      this.w = r.width / U; this.h = r.height / U; this.cam.aspect = r.width / Math.max(1, r.height);
      /* a long, flat lens: characters near the edge of a wide or very tall section keep their true shape */
      const c = this.cam; c.fov = Math.min(18, 162 / this.h); c.position.z = this.h / 2 / Math.tan(THREE.MathUtils.degToRad(c.fov / 2)); c.near = Math.max(1, c.position.z - 22); c.far = c.position.z + 45; c.updateProjectionMatrix();
    }
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  }
  at(cx, cy) { return { x: (cx - this.r.left) / U - this.w / 2, y: this.h / 2 - (cy - this.r.top) / U }; }
  slot(el) { const r = el.getBoundingClientRect(), a = this.at(r.left, r.bottom), b = this.at(r.right, r.top); return { l: a.x, b: a.y, r: b.x, t: b.y, w: b.x - a.x, h: b.y - a.y, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  eye() { if (mouse.live) return this.at(mouse.cx, mouse.cy); return { x: Math.sin(this.t * .6) * this.w * .3, y: Math.sin(this.t * .43) * this.h * .25 }; }
}
/* point on a rounded frame, evenly spaced by distance: u is 0..1 clockwise from the top middle */
export const framePoint = (u, a, b) => {
  const P = 4 * (a + b), d = ((u % 1 + 1) % 1) * P;
  if (d < a) return [d, b]; if (d < a + 2 * b) return [a, b - (d - a)]; if (d < 3 * a + 2 * b) return [a - (d - a - 2 * b), -b]; if (d < 3 * a + 4 * b) return [-a, -b + (d - 3 * a - 2 * b)]; return [-a + (d - 3 * a - 4 * b), b];
};
export const progress = pin => { const r = pin.getBoundingClientRect(), d = r.height - pin.firstElementChild.offsetHeight; return d > 60 ? clamp(-r.top / d, 0, 1) : clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1); /* not pinned: follow the scroll past it */ };
export const ease = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
export const pop = x => x >= 1 ? 1 : x <= 0 ? .001 : 1 - Math.pow(1 - x, 3) * Math.cos(x * 7);

/* ---------- small physics: soft pile of round bodies ---------- */
export class Pile {
  constructor(st, slot, list, gap = .075) {
    this.st = st; this.slotEl = slot; this.boxes = []; this.time = 0; this.on = false; this.g = 20; this.grab = null; this.host = st.el.parentElement;
    this.host.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.target.closest("button,a,input")) return; this.grab = this.find(st.at(e.clientX, e.clientY)); });
    this.host.addEventListener("mousedown", e => { if (this.grab) e.preventDefault(); });
    addEventListener("pointerup", () => { this.grab = null; }); addEventListener("blur", () => { this.grab = null; });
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
      for (const b of L) { b.vy -= this.g * h; if (!this.g) { b.vx += rnd(-1, 1) * h * 2; b.vy += rnd(-1, 1.05) * h * 2; } b.ox = b.x; b.oy = b.y; b.pv = b.vy; b.x += b.vx * h; b.y += b.vy * h; b.hit = false; }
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
          if (p && b === this.grab) { b.x += (p.x - b.x) * .3; b.y += (p.y - b.y) * .3; }
          else if (p) { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy), R = b.r + .22; if (d < R && d > .001) { b.x += dx / d * (R - d) * .25; b.y += dy / d * (R - d) * .25; } }
          if (b.x < s.l + b.r) b.x = s.l + b.r; if (b.x > s.r - b.r) b.x = s.r - b.r;
          if (b.y < s.b + b.r) { b.y = s.b + b.r; b.hit = true; }
          if (this.near && this.g && b !== this.grab) { const lid = s.t + b.r * .25; if (b.y > lid) b.y = lid; } /* never bounce up over the words above */
          const roof = (this.near ? s.t : this.st.h / 2 - .7) - b.r; if (!this.g && b.y > roof) b.y = roof;
        }
      }
      for (const b of L) {
        b.vx = clamp((b.x - b.ox) / h, -9, 9); b.vy = clamp((b.y - b.oy) / h, -16, 11); if (!this.g) { b.vx = clamp(b.vx, -1.6, 1.6); b.vy = clamp(b.vy, -1.6, 1.6); b.hit = false; }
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
      b.a = Math.atan2(Math.sin(b.a), Math.cos(b.a)); if (b.hit || b === this.grab) b.a = damp(b.a, b.tilt, 2.2, dt);
      b.q = damp(b.q, 0, 7, dt); const w = b.q * Math.cos(t * 26), z = (this.near && !reduce ? b.r * pop((t - b.t0) / .3) : b.r) * 1.2; /* limbs and toppers reach past the round body that collides */
      b.h.root.position.set(b.x, b.y - b.q * b.r * .4, b.z); b.h.root.rotation.z = b.a;
      b.h.root.scale.set(z * (1 + w * .5), z * (1 - w), z * (1 + w * .5));
      b.h.look(e.x, e.y, b.x, b.y, dt, .8);
    }
  }
  find(p) { let best = null, d = 9; for (const b of this.items) if (b.live) { const q = Math.hypot(b.x - p.x, b.y - p.y); if (q < b.r * 1.15 && q < d) { d = q; best = b; } } return best; }
  pick(p) { const b = this.find(p); if (b && !this.grab) { b.vy = 7; b.vx = rnd(-1.5, 1.5); b.y += .05; } return b; }
}

let guide = null; export const setGuide = f => { guide = f; };
/* ---------- main loop ---------- */
export let vh = 0;
let vw = 0, last = 0, slow = 0, n = 0, level = 0, dead = false, warm = false; /* warm: every scene is prepared, so timings are fair */
const tall = document.createElement("i"); tall.style.cssText = "position:absolute;top:0;width:0;height:100lvh;visibility:hidden"; layer.append(tall);
const fit = () => { const w = root.clientWidth, h = mobile ? Math.max(innerHeight, tall.offsetHeight) : innerHeight; if (w === vw && h === vh) return; vw = w; vh = h; renderer.setSize(w, h); };
export const frame = dt => {
  fit(); if (guide) guide(dt); renderer.domElement.style.transform = "translate3d(0," + scrollY + "px,0)";
  renderer.setScissorTest(false); renderer.setClearColor(0, 0); renderer.clear(); renderer.setScissorTest(true);
  for (const s of stages) {
    if (!s.measure()) continue;
    s.ready(); s.t += dt; s.tick(dt); const y = vh - s.r.bottom;
    renderer.setViewport(s.r.left, y, s.r.width, s.r.height); renderer.setScissor(s.r.left, y, s.r.width, s.r.height); renderer.clearDepth(); renderer.render(s.scene, s.cam);
  }
};
const die = () => { dead = true; root.classList.remove("has3d"); layer.replaceChildren(); };
renderer.domElement.addEventListener("webglcontextlost", die);
const loop = t => {
  if (dead) return; requestAnimationFrame(loop); if (document.hidden) { last = t; return; }
  const raw = (t - last) / 1000; last = t; frame(Math.min(raw, .034));
  /* if the device struggles, draw fewer pixels */
  if (raw < .4 && level < 2) { n++; slow += raw; if (n === 80) { if (slow / n > (warm ? .027 : .05)) { level++; dpr = Math.max(.85, dpr * .78); renderer.setPixelRatio(dpr); vw = 0; } n = slow = 0; } }
};
/* call once every scene is registered */
export const start = () => {
if (reduce) {
  let q = 0; const draw = () => { if (!q && !dead) q = requestAnimationFrame(() => { q = 0; for (const s of stages) s.t = Math.max(s.t, 30); frame(.5); }); };
  ["scroll", "resize", "x:crew", "x:faq", "x:shop", "x:guide", "x:work", "x:kinds", "load"].forEach(e => addEventListener(e, draw, { passive: true })); draw(); setTimeout(draw, 1500);
} else requestAnimationFrame(t => { last = t; loop(t); });
};
/* prepare the scenes further down while the visitor is reading, top to bottom, one at a time */
export const prepare = () => {
  stages.sort((a, b) => a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1); if (reduce) dispatchEvent(new Event("resize"));
  const idle = window.requestIdleCallback || (f => setTimeout(f, 60));
  const prep = i => { const s = stages[i]; if (!s || dead) { setTimeout(() => { warm = true; n = slow = 0; }, 1500); return; } if (!s.tick) { s.measure(); s.ready(); renderer.compileAsync(s.scene, s.cam).catch(() => {}); } setTimeout(() => idle(() => prep(i + 1), { timeout: 1500 }), 250); };
  prep(0);
};
