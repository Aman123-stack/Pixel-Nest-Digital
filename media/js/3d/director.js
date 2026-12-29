/* Film scenes: a stage with a real moving camera, driven by the scroll, plus actors who walk, sit, carry and look. */
import * as THREE from "three";
import { Stage, studioEnv, renderer, U, clamp, damp, mouse, mobile, strong, reduce, real, spring, progress, ease, pop, $ } from "./engine.js";
import { Nestling } from "./cast.js";
import { halo } from "./gear.js";

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
/* value between keys [[at, value], ...]. track eases into every key, path glides through them (for the camera) */
const mixv = (a, b, u) => Array.isArray(a) ? a.map((q, i) => q + (b[i] - q) * u) : a + (b - a) * u;
export const track = K => p => { if (p <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (p < K[i][0]) { const u = (p - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return mixv(K[i - 1][1], K[i][1], u * u * (3 - 2 * u)); } return K.at(-1)[1]; };
export const path = K => { const n = K.length, D = K.map((k, i) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(n - 1, i + 1)]; return i && i < n - 1 ? k[1].map((_, j) => (b[1][j] - a[1][j]) / (b[0] - a[0])) : k[1].map(() => 0); }); return p => { if (p <= K[0][0]) return [...K[0][1]]; for (let i = 1; i < n; i++) if (p < K[i][0]) { const h = K[i][0] - K[i - 1][0], u = (p - K[i - 1][0]) / h, u2 = u * u, u3 = u2 * u; return K[i][1].map((v, j) => (2 * u3 - 3 * u2 + 1) * K[i - 1][1][j] + (u3 - 2 * u2 + u) * h * D[i - 1][j] + (3 * u2 - 2 * u3) * v + (u3 - u2) * h * D[i][j]); } return [...K[n - 1][1]]; }; };
export const span = (p, a, b) => { const u = clamp((p - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
export const lin = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
/* 0 -> 1 -> 0 window with soft ends */
export const show = (p, a, b, c, d) => span(p, a, b) * (1 - span(p, c, d));

if (strong) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }

export class Film extends Stage {
  /* pin: the tall section that is scrolled through; still: the moment shown when motion is switched off */
  constructor(sel, pin, init, { bg = null, fog = 0, still = 1, env = 1, trim = [0, 1] } = {}) {
    super(sel, init); if (!this.el) return;
    this.pin = $(pin); this.trim = trim; this.still = still; this.p = -1; const s = this.scene = new THREE.Scene(); s.environment = studioEnv; s.environmentIntensity = env;
    if (bg) { s.background = new THREE.Color(bg); if (fog) s.fog = new THREE.Fog(bg, fog, fog * 2.6); }
    this.cam = new THREE.PerspectiveCamera(30, 1, .1, 160); this.film = true; this.v = V(0, 0, 0); this.mx = this.my = 0;
  }
  measure() {
    const r = this.r = this.el.getBoundingClientRect(); this.w = r.width / U; this.h = r.height / U; this.cam.aspect = r.width / Math.max(1, r.height); this.tall = this.cam.aspect < .85; this.narrow = this.cam.aspect < 1.25;
    const on = r.width > 0 && r.bottom > 0 && r.top < innerHeight; if (on || !this.tick) this.q = this.trim[0] + (this.trim[1] - this.trim[0]) * progress(this.pin); return on;
  }
  /* scroll position 0..1 on a soft spring with a top speed, so the camera always moves like a real one, however wildly the page is scrolled */
  scrub(dt) { const q = reduce ? this.still : this.q; const m = this.go ||= { x: q, v: 0 }, now = performance.now(), back = now - (m.at || 0) > 400; m.at = now; if (reduce || back) /* just came into view: start where the page is */ { m.x = q; m.v = 0; } else spring(m, q, 9, real, .36); return this.p = clamp(m.x, 0, 1); }
  /* aim the camera. fov is for a wide screen; narrower screens open up so the subject still fits. ox, oy shift the picture (fractions of the frame) */
  shoot(pos, to, fov = 30, ox = 0, oy = 0, dt = .016, sway = .25) {
    const c = this.cam, a = c.aspect, k = Math.max(1, Math.pow(1.6 / a, this.tall ? .5 : .8));
    c.fov = Math.min(58, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * k)));
    const tx = mouse.live ? (mouse.cx / innerWidth - .5) * 2 : 0, ty = mouse.live ? (mouse.cy / innerHeight - .5) * 2 : 0; this.mx = damp(this.mx, reduce ? 0 : tx, 3, dt); this.my = damp(this.my, reduce ? 0 : ty, 3, dt);
    const br = reduce ? 0 : Math.sin(this.t * .5) * .03;
    c.position.set(pos[0] + this.mx * sway, pos[1] - this.my * sway * .5 + br, pos[2]); c.lookAt(to[0], to[1], to[2]);
    const W = 1000, H = W / a; c.setViewOffset(W, H, -ox * W, oy * H, W, H);
  }
  /* page position of a point in the scene, relative to the stage */
  spot(v) { const q = this.v.copy(v).project(this.cam); return { x: (q.x + 1) / 2 * this.r.width, y: (1 - q.y) / 2 * this.r.height, ok: q.z < 1 }; }
  /* where the pointer is, as a point in front of the camera */
  gaze(d = 6) { const m = mouse.live ? [(mouse.cx - this.r.left) / this.r.width * 2 - 1, 1 - (mouse.cy - this.r.top) / this.r.height * 2] : [Math.sin(this.t * .6) * .5, Math.sin(this.t * .43) * .3]; const q = V(m[0], m[1], .5).unproject(this.cam).sub(this.cam.position).normalize().multiplyScalar(d); return q.add(this.cam.position); }
}

/* warm key light that can throw real shadows on computers, cool edge light from behind, soft fill */
export const rig = (st, { key = "#ffd9ae", rim = "#8fc4ff", power = 60, at = [4, 7, 6], to = [0, 1, 0], fill = .5, size = 9 } = {}) => {
  const k = new THREE.SpotLight(key, power * 6, 0, .62, .75, 1.6); k.position.set(...at); k.target.position.set(...to);
  if (strong) { k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.camera.near = 1; k.shadow.camera.far = 30; k.shadow.bias = -.0006; k.shadow.normalBias = .03; k.shadow.radius = 5; }
  const r = new THREE.DirectionalLight(rim, 2.4); r.position.set(-5, 4, -6); const f = new THREE.HemisphereLight("#ffe9d2", "#2a1a12", fill); st.scene.add(k, k.target, r, f); return { key: k, rim: r, fill: f, set: v => { k.intensity = power * 6 * v; r.intensity = 2.4 * v; f.intensity = fill * v; } };
};
export const casts = o => { if (strong) o.traverse(m => { if (m.isMesh && !m.material.transparent && !m.material.isMeshBasicMaterial) { m.castShadow = m.receiveShadow = true; } }); return o; };
export const floor = (st, c, { r = 60, y = 0 } = {}) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshLambertMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = strong; st.scene.add(m); return m; };
/* soft round contact shadow */
let blobM; export const blob = (o = .55, c = "#000") => { const h = halo("#fff", 1); blobM ||= h.material.map; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobM, color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -1; return m; };

/* a member of the family on set. put() places the feet, and walks if that means moving; gaze() turns the head */
export class Actor {
  constructor(st, kind, s = .5, ground = true) {
    this.st = st; this.h = new Nestling(kind, { rig: true }); this.s = s; this.root = this.h.root; this.root.scale.setScalar(s); casts(this.root); st.scene.add(this.root);
    this.hand = new THREE.Group(); this.hand.position.set(0, -.12, .72); this.h.body.add(this.hand); this.first = true; this.f = 0; this.hop = 9; this.ph = Math.random() * 6; this.q = V(0, 0, 0);
    if (ground) { this.sh = blob(.5); st.scene.add(this.sh); }
  }
  holds(o, s = 1, at = [0, 0, 0], rot = [0, 0, 0]) { o.scale.setScalar(s); o.position.set(...at); o.rotation.set(...rot); casts(o); this.hand.add(o); return o; }
  cheer() { this.hop = 0; this.h.joy = 1; }
  put(x, y, z, face, dt, { ground = y, grow = 1, spin = 0, lean = 0 } = {}) {
    [x, y, z] = this.smooth(x, y, z, grow, dt); const r = this.root, s = this.s; if (this.first) { this.lx = x; this.lz = z; this.f = face; } const d = Math.hypot(x - this.lx, z - this.lz) / s; this.lx = x; this.lz = z;
    this.h.walk(reduce || this.h.floats || this.h.sit ? 0 : d, dt); this.first = false;
    this.f += Math.atan2(Math.sin(face - this.f), Math.cos(face - this.f)) * (reduce ? 1 : 1 - Math.exp(-8 * dt)); this.hop += dt;
    const j = reduce ? 0 : (.5 - .5 * Math.cos(Math.min(1, this.hop / .6) * Math.PI * 2)) * .7, fl = this.h.floats && !reduce ? Math.sin(this.st.t * 1.6 + this.ph) * .14 : 0;
    r.visible = grow > .01; r.scale.setScalar(s * Math.max(.001, grow)); r.position.set(x, y + (this.up = this.up === undefined || reduce ? (this.h.sit ? .52 : 1) : damp(this.up, this.h.sit ? .52 : 1, 9, dt)) * s * grow + (j + fl) * s, z); r.rotation.set(lean, this.f, spin);
    if (this.sh) { const up = r.position.y - ground - s; this.sh.visible = grow > .05; this.sh.position.set(x, ground + .012, z); this.sh.scale.setScalar(s * 2.7 * grow * clamp(1 - up * .22, .2, 1)); this.sh.material.opacity = .6 * clamp(1 - up * .3, 0, 1); }
    return this;
  }
  /* a new place in the script is walked to, never jumped to: the sudden part of a move becomes a distance that shrinks softly */
  smooth(x, y, z, grow, dt) {
    const A = [x, y, z], o = this.off ||= [0, 1, 2].map(() => ({ x: 0, v: 0 })), L = this.was_; let d = L ? Math.hypot(x - L[0], y - L[1], z - L[2]) : 0;
    if (!L || reduce || grow < .05 || real > .09) { o.forEach(q => { q.x = q.v = 0; }); d = 0; this.go_ = null; } else if (d > .25 && d > this.step_ * 3 + .1) { o.forEach((q, i) => { q.x += L[i] - A[i]; q.v += this.go_?.[i] || 0; }); d = this.step_; }
    else this.go_ = A.map((v, i) => L ? (v - L[i]) / Math.max(dt, .004) : 0); this.step_ = d; this.was_ = A; return A.map((v, i) => { const q = o[i]; if (q.x || q.v) { spring(q, 0, 7, dt); if (Math.abs(q.x) + Math.abs(q.v) < .002) q.x = q.v = 0; } return v + q.x; });
  }
  see(v, dt, k = 1) { r_.copy(v); this.root.updateMatrixWorld(); this.root.worldToLocal(r_); const back = r_.z < 0 ? Math.sign(r_.x || 1) * -r_.z * 1.2 : 0; this.h.look(r_.x + back, r_.y, 0, 0, dt, k); return this; }
}
const r_ = V(0, 0, 0);
/* lines of text on the page that come and go with the film */
export const cue = (el, v, y = 24) => { if (!el) return; const k = Math.round(v * 200) / 200; if (el._k === k) return; el._k = k; el.style.opacity = k; el.style.translate = "0 " + ((1 - k) * y).toFixed(1) + "px"; el.style.visibility = k < .02 ? "hidden" : ""; el.style.pointerEvents = k > .6 ? "" : "none"; };
export { ease, pop };
