/* PixelNest 3D engine: one renderer and one canvas draw every scene. Each scene is scissored to its own
   stage element. World units: 1 unit = 100 CSS px, so 3D lines up with the page. */
import * as THREE from "three";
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
export let dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75); try { dpr = Math.min(dpr, +sessionStorage.pnq || 9); } catch {} /* what this device managed last time */
renderer.setPixelRatio(dpr);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.autoClear = false; renderer.debug.checkShaderErrors = false; /* asking for errors makes the page wait for the graphics card */ renderer.shadowMap.autoUpdate = false;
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
/* a box with round edges; q is how finely the edges are cut */
const rbox = (w, h, d, q, r) => {
  const n = q * 2 + 1, k = [], g = new THREE.BufferGeometry(), S = [w, h, d], I = S.map(v => v / 2 - r), N = n * n * 36, P = new Float32Array(N * 3), M = new Float32Array(N * 3), U = new Float32Array(N * 2); let o = 0;
  for (let i = 0; i <= n; i++) k.push(i <= q ? [-1, (i - q) / q] : [1, (i - q - 1) / q]); /* which flat part it belongs to, and how far round the edge */
  const put = (a, b, c, s, i, j) => { const A = Math.tan(k[i][1] * Math.PI / 4), B = Math.tan(k[j][1] * Math.PI / 4), l = 1 / Math.sqrt(1 + A * A + B * B), v = o * 3; M[v + a] = s * l; M[v + b] = A * l; M[v + c] = B * l; P[v + a] = s * I[a] + r * M[v + a]; P[v + b] = k[i][0] * I[b] + r * M[v + b]; P[v + c] = k[j][0] * I[c] + r * M[v + c]; U[o * 2] = P[v + b] / S[b] + .5; U[o * 2 + 1] = P[v + c] / S[c] + .5; o++; };
  for (const [a, b, c] of [[0, 2, 1], [1, 0, 2], [2, 0, 1]]) for (const s of [1, -1]) { const flip = (a === 2 ? 1 : -1) * s < 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [x, y] of flip ? [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]] : [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) put(a, b, c, s, i + x, j + y); }
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(M, 3)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); return g;
}, boxes = {};
export const C = { g: "#17b978", mint: "#a8f0cd", v: "#2f4dff", lilac: "#cbbcff", w: "#fffaf2", k: "#141a4a", c: "#ff6a1f", y: "#ffcb3d", s: "#7cc8ff", p: "#ff86a8", u: "#7a52f4" };
export const mats = {};
export const mat = (k, o) => mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color: C[k] || k, roughness: .34, metalness: .02, ...o }));
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, typeof m === "string" ? mat(m) : m); o.position.set(x, y, z); return o; };
export const group = (...k) => { const g = new THREE.Group(); g.add(...k); return g; };
export const seg = mobile ? 18 : 28;
export const G = {
  ball: new THREE.SphereGeometry(1, seg + 8, seg), cube: rbox(1.74, 1.74, 1.6, 5, .5), can: new THREE.CapsuleGeometry(.8, .42, 8, seg),
  bun: rbox(1.96, 1.5, 1.5, 5, .6), eye: new THREE.SphereGeometry(.25, 18, 14), pupil: new THREE.SphereGeometry(.135, 14, 10),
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
export const box = (w, h, d, r = .1) => { r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); return boxes[[w, h, d, r]] ||= rbox(w, h, d, r < .025 ? 1 : r < .07 || mobile ? 2 : 3, r); };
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
  /* builds the scene in small steps, so the page never has to wait for it. "wait" means: nothing to do just now */
  *make() {
    this.measure(); const g = this.init(this); let r; while (!(r = g.next()).done) yield r.value; const S = this.scene, all = []; yield;
    let left = 0; for (const o of [...S.children]) { if (o.isLight) continue; left++; renderer.compileAsync(o, this.cam, S).catch(() => {}).then(() => left--); yield; } while (left) yield "wait";
    const tex = new Set(); S.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite) all.push(o); if (o.isLight) o.layers.enable(31); for (const m of [].concat(o.material || [])) for (const k in m) if (m[k] && m[k].isTexture && m[k].image && !m[k].isRenderTargetTexture) tex.add(m[k]); });
    for (const t of tex) { renderer.initTexture(t); yield; }
    this.measure(); r.value(.016); yield;
    /* draw a few parts at a time into one hidden corner: the graphics card now has everything */
    const off = [], done = new Set(), part = all.filter(o => { const k = o.geometry.uuid + [].concat(o.material).map(m => m.uuid) + o.castShadow; return !done.has(k) && done.add(k); });
    S.updateMatrixWorld(); S.matrixWorldAutoUpdate = false; S.traverse(o => { if (!o.visible) { off.push(o); o.visible = true; } });
    for (let i = 0; i < part.length; i += 6) { this.rehearse(part.slice(i, i + 6)); yield; }
    S.matrixWorldAutoUpdate = true; off.forEach(o => { o.visible = false; });
    this.tick = r.value; this.fresh = true;
  }
  rehearse(part) {
    const cull = part.map(o => o.frustumCulled), c = this.cam; part.forEach(o => { o.layers.enable(31); o.frustumCulled = false; }); c.layers.set(31);
    renderer.shadowMap.needsUpdate = true; renderer.setScissorTest(true); renderer.setViewport(0, 0, 2, 2); renderer.setScissor(0, 0, 2, 2); renderer.render(this.scene, c);
    c.layers.set(0); part.forEach((o, i) => { o.layers.disable(31); o.frustumCulled = cull[i]; });
  }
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
/* write a style value only when it changed: every write makes the browser restyle the whole section */
export const prop_ = (el, k, v) => { const m = el._v ||= {}; if (m[k] !== v) { m[k] = v; el.style.setProperty(k, v); } };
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
let turn = 0, held = null, lastY = 0, moving = 0, vw = 0, last = 0, slow = 0, n = 0, level = 0, dead = false, warm = false; /* warm: every scene is prepared, so timings are fair */
const tall = document.createElement("i"); tall.style.cssText = "position:absolute;top:0;width:0;height:100lvh;visibility:hidden"; layer.append(tall);
const fit = () => { const w = root.clientWidth, h = mobile ? Math.max(innerHeight, tall.offsetHeight) : innerHeight; if (w === vw && h === vh) return; vw = w; vh = h; renderer.setSize(w, h); };
export const frame = dt => {
  fit(); const see = stages.filter(s => s.measure() && s.tick), y0 = scrollY;
  /* a held scene: the picture is fixed to the screen, so it cannot shake. Otherwise it travels with the page */
  const hold = see.some(s => s.film && s.pin !== s.el.parentElement && Math.abs(s.r.top) < 1), cs = renderer.domElement.style; if (hold !== held) { held = hold; cs.position = hold ? "fixed" : ""; if (hold) cs.transform = "none"; } if (!hold) cs.transform = "translate3d(0," + y0 + "px,0)";
  moving = y0 !== lastY ? .2 : Math.max(0, moving - dt); lastY = y0;
  if (guide) guide(dt, moving > 0);
  renderer.setScissorTest(false); renderer.setClearColor(0, 0); renderer.clear(); renderer.setScissorTest(true);
  turn++; for (const s of see) {
    s.t += dt; s.tick(dt); const y = vh - s.r.bottom; if (turn & 1 || s.fresh) { renderer.shadowMap.needsUpdate = true; s.fresh = false; } /* shadows follow at half speed */
    renderer.setViewport(s.r.left, y, s.r.width, s.r.height); renderer.setScissor(s.r.left, y, s.r.width, s.r.height); renderer.clearDepth(); renderer.render(s.scene, s.cam);
  }
};
const die = () => { dead = true; root.classList.remove("has3d"); layer.replaceChildren(); };
renderer.domElement.addEventListener("webglcontextlost", die);
const loop = t => {
  if (dead) return; requestAnimationFrame(loop); if (document.hidden) { last = t; return; }
  const raw = (t - last) / 1000; last = t; work(moving > 0 ? 4 : 12); frame(Math.min(raw, .034));
  /* if the device struggles, draw fewer pixels */
  if (raw < .4 && level < 2 && warm) { n++; slow += raw; if (n >= 50) { if (slow / n > .025) { level++; dpr = Math.max(.85, dpr * .78); try { sessionStorage.pnq = dpr; } catch {} renderer.setPixelRatio(dpr); vw = 0; } n = slow = 0; } }
};
/* call once every scene is registered */
export const start = () => {
if (reduce) {
  let q = 0; const draw = () => { if (!q && !dead) q = requestAnimationFrame(() => { q = 0; for (const s of stages) s.t = Math.max(s.t, 30); frame(.5); }); };
  ["scroll", "resize", "x:crew", "x:faq", "x:shop", "x:guide", "x:work", "x:kinds", "load"].forEach(e => addEventListener(e, draw, { passive: true })); draw(); setTimeout(draw, 1500);
} else requestAnimationFrame(t => { last = t; loop(t); });
};
/* ---------- getting scenes ready: nearest first, a few milliseconds at a time ---------- */
let order = [], asked = 0, near = 0;
export const work = ms => {
  if (warm || dead) return; const end = performance.now() + ms, now = performance.now();
  if (now - asked > 250) { asked = now; const far = s => { const r = s.el.getBoundingClientRect(); return r.top > 0 ? r.top : Math.max(0, -r.bottom) * 1.5; }; const q = stages.filter(s => !s.tick && (all || s.el.id === "st-hero")).map(s => [far(s), s]).sort((a, b) => a[0] - b[0]); near = q.length ? q[0][0] : 0; order = q.map(x => x[1]); if (!order.length && all) { warm = true; n = slow = 0; return; } }
  /* while the page moves, only build what is about to be seen */
  if (moving > 0 && order[0] && !(near < innerHeight * 1.6)) return;
  let i = 0; while (i < order.length && performance.now() < end) {
    const s = order[i]; if (s.tick) { i++; continue; }
    try { s.job ||= s.make(); if (s.job.next().value === "wait") i++; if (s.tick && reduce) dispatchEvent(new Event("resize")); } catch (e) { console.warn("scene off:", s.el.id, e); stages.splice(stages.indexOf(s), 1); order.splice(i, 1); }
  }
};
let all = false; export const prepare = () => { all = true; stages.sort((a, b) => a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1); if (reduce) { const go = () => { work(12); if (!warm) requestAnimationFrame(go); }; go(); } };
