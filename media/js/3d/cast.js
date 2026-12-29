/* The Nestlings: PixelNest's own characters. Every one has a beak and stub wings; every body is different.
   A character is described once, its still parts are baked into a few merged meshes, and all copies share them. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { C, G, playG, box, damp, clamp, rnd, mobile, strong, group } from "./engine.js";

/* ---------- surfaces ---------- */
export const canvasMap = (size, draw, srgb = true) => {
  const c = document.createElement("canvas"); c.width = c.height = size; draw(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
};
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/* fine clay grain, so matte bodies catch light like a hand-made model */
const grain = canvasMap(128, (x, n) => { const r = seeded(7), d = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = 118 + r() * 44; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); }, false); grain.repeat.set(3, 3);
const terrazzo = canvasMap(512, (x, n) => {
  const r = seeded(21); x.fillStyle = "#fff"; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 120; i++) { x.fillStyle = [C.k, C.y, C.w, C.mint, C.c][i % 5]; x.save(); x.translate(r() * n, r() * n); x.rotate(r() * 6); const s = 5 + r() * 11; x.beginPath(); x.moveTo(-s, -s * .4); x.lineTo(s * .5, -s * .8); x.lineTo(s, s * .3); x.lineTo(-s * .3, s * .7); x.closePath(); x.fill(); x.restore(); }
});
export const SURF = {
  /* equipment: anodised metal, bare steel, rubber, painted plastic, coated glass */
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .82, roughness: .36, bumpMap: grain, bumpScale: .25 }),
  steel: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: .2 }),
  rubber: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: .86, bumpMap: grain, bumpScale: .8 }),
  satin: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .1, roughness: .42 }),
  clay: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, bumpMap: grain, bumpScale: .6 }),
  gloss: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .24, clearcoat: 1, clearcoatRoughness: .12 }),
  felt: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  terrazzo: new THREE.MeshPhysicalMaterial({ vertexColors: true, map: terrazzo, roughness: .3, clearcoat: .8, clearcoatRoughness: .2 }),
  crystal: new THREE.MeshPhysicalMaterial({ color: "#c9b2ff", roughness: .06, metalness: .05, flatShading: true, transparent: true, opacity: .66, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, side: THREE.DoubleSide })
};

/* built-in graphics and phones: no lacquer layer, and no fine grain (which glitters when the camera moves) */
export const light = m => { if (!strong) { if (m.clearcoat) { m.clearcoat = 0; m.roughness *= .8; } m.bumpMap = null; } return m; };
for (const k in SURF) if (k !== "crystal") light(SURF[k]);
for (const k in SURF) SURF[k].userData.fuse = k !== "crystal";
/* see-through crystal: far side first, then near side, as two fixed materials (one two-sided material would be rebuilt every frame) */
const crystalBack = SURF.crystal.clone(); crystalBack.side = THREE.BackSide; crystalBack.userData = {}; SURF.crystal.side = THREE.FrontSide;

/* ---------- part builder ---------- */
const col = c => new THREE.Color(C[c] || c);
/* p(geometry, surface, colour, position, scale, rotation) */
export const p = (g, s, c, at = [0, 0, 0], sc = 1, rot = [0, 0, 0]) => ({ g, s, c, m: new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), Array.isArray(sc) ? new THREE.Vector3(...sc) : new THREE.Vector3(sc, sc, sc)) });
const flat = q => {
  const g = q.g.clone().applyMatrix4(q.m), n = g.attributes.position.count, /* neighbouring triangles share their corners: far less to draw */ I = g.index ? new Uint32Array(g.index.array) : Uint32Array.from({ length: n }, (_, i) => i), k = col(q.c), a = new Float32Array(n * 3);
  if (q.m.determinant() < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
  g.setIndex(new THREE.BufferAttribute(I, 1));
  for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3);
  for (const key of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(key)) g.deleteAttribute(key);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g;
};
export const bake = parts => { const by = {}; parts.forEach(q => (by[q.s] ||= []).push(flat(q))); return Object.entries(by).map(([s, g]) => { const o = mergeGeometries(g); o.clearGroups(); return { g: o, m: SURF[s] }; }); };
export const meshes = baked => group(...baked.map(b => { const o = new THREE.Mesh(b.g, b.m); if (b.m === SURF.crystal) { o.renderOrder = 2; const far = new THREE.Mesh(b.g, crystalBack); far.renderOrder = 1; o.add(far); } return o; }));

/* ---------- shared anatomy ---------- */
const q1 = mobile ? 22 : strong ? 34 : 26, q2 = strong ? 22 : 16, ball = new THREE.SphereGeometry(1, q1, q1 * .7 | 0), small = new THREE.SphereGeometry(1, 16, 12), cyl = new THREE.CylinderGeometry(1, 1, 1, 36), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 12);
const beakG = up => { const pts = [[0, 0], [.2, .0], [.205, .05], [.17, .16], [.1, .27], [.035, .34], [0, .355]].map(a => new THREE.Vector2(...a)); const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(20), 24, up ? -Math.PI / 2 : Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); g.computeVertexNormals(); return g; };
const beakTop = beakG(false), beakLow = beakG(true);
const wingG = (() => { const g = new THREE.SphereGeometry(1, 18, 14); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setX(i, P.getX(i) * .34); P.setZ(i, P.getZ(i) * (.62 + y * .18)); if (y < 0) P.setZ(i, P.getZ(i) - y * y * .35); } g.computeVertexNormals(); return g; })();
/* iris, pupil and glint are caps that sit exactly on the eyeball */
const lens = (r, a) => { const g = new THREE.SphereGeometry(r, q2, strong ? 7 : 5, 0, Math.PI * 2, 0, a); g.rotateX(Math.PI / 2); return g; };
const irisOf = {}, iris = c => irisOf[c] ||= bake([p(lens(1.012, .74), "gloss", c), p(lens(1.026, .5), "gloss", "k"), p(lens(1.04, .15), "gloss", "w", [0, 0, 0], 1, [-.3, .28, 0])])[0].g;
const lidG = new THREE.SphereGeometry(1.075, q2, q2 / 2, 0, Math.PI * 2, 0, Math.PI / 2), lidMat = {}, lid = c => lidMat[c] ||= new THREE.MeshStandardMaterial({ color: col(c), roughness: .5, side: THREE.DoubleSide, userData: { fuse: true } });
const tag = (s, gap, top, z, parts) => parts.map(q => ({ ...q, leg: s, hip: [s * gap, top + .05, z] }));
const legs = (gap, top, c, z = 0) => [-1, 1].flatMap(s => tag(s, gap, top, z, [p(cyl, "clay", c, [s * gap, (top - .92) / 2, z], [.042, top + .92, .042]), ...[-.5, 0, .5].map(a => p(cap(.045, .17), "clay", c, [s * gap + Math.sin(a) * .1, -.95, z + .09 * Math.cos(a)], 1, [Math.PI / 2, 0, -a]))]));

/* ---------- the cast ---------- */
const lathe = (pts, n = q1) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(a => new THREE.Vector2(...a))).getPoints(34), n);
const starBody = (() => { const g = new THREE.SphereGeometry(1, q1 * 2, q1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), l = Math.hypot(x, y), a = Math.atan2(y, x) - Math.PI / 2, k = .68 * (1 + .3 * l * Math.cos(5 * a)); P.setXYZ(i, x * k, y * k, P.getZ(i) * .42); } g.computeVertexNormals(); return g; })();
const tufts = (() => { const out = [], n = mobile ? 190 : 330, g = new THREE.ConeGeometry(.062, .3, 5), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), qn = new THREE.Quaternion(), e = new THREE.Euler(), r = seeded(5);
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, l = Math.sqrt(1 - y * y); v.set(Math.cos(a) * l, y, Math.sin(a) * l); if (v.z > .52 && Math.abs(v.x) < .62 && Math.abs(v.y - .05) < .56) continue; v.x += (r() - .5) * .35; v.y += (r() - .5) * .35; v.normalize(); qn.setFromUnitVectors(up, v); e.setFromQuaternion(qn); out.push(p(g, "felt", ["#ffcb3d", "#ffd968", "#ffb52e"][i % 3], [v.x * .6, .1 + v.y * .6, v.z * .6], [1, .8 + r() * .7, 1], [e.x, e.y, e.z])); } return out; })();
const blade = box(.62, .05, .16, .024);

const CAST = {
  /* a film loop on legs */
  loop: { still: [p(new THREE.TorusGeometry(.53, .27, mobile ? 18 : 26, mobile ? 44 : 64), "gloss", "c", [0, .12, 0]), ...Array.from({ length: 11 }, (_, i) => { const a = Math.PI * .72 + i * Math.PI * 1.56 / 10; return p(box(.085, .13, .05, .02), "clay", "w", [Math.cos(a) * .53, .12 + Math.sin(a) * .53, .262], 1, [0, 0, a - Math.PI / 2]); }), ...legs(.2, -.5, "k")],
    eyes: [[-.175, .75, .19, .185, "c", .1], [.175, .75, .19, .185, "c", .1]], beak: [0, .53, .27, .8, "y"], wings: [.78, .1, 0, "c", .3], top: .95,
    live: [{ parts: [p(playG, "gloss", "w", [.02, 0, 0], .26)], at: [0, .12, 0], tick: (o, t) => { o.rotation.y = t * 1.6; } }] },
  /* a pom-pom with a paintbrush */
  puff: { still: [p(ball, "felt", "#ffb52e", [0, .1, 0], .6), ...tufts, p(ball, "clay", "w", [0, .13, .43], [.44, .4, .22]), p(cyl, "clay", "k", [.52, .72, .05], [.03, .5, .03], [0, 0, -.5]), p(cyl, "gloss", "s", [.655, .965, .05], [.05, .1, .05], [0, 0, -.5]), p(new THREE.ConeGeometry(.06, .2, 14), "clay", "p", [.72, 1.09, .05], 1, [0, 0, -.5]), ...legs(.18, -.4, "c")],
    eyes: [[-.15, .22, .54, .2, "v", -.2], [.17, .2, .56, .14, "v", -.2]], beak: [0, .01, .6, .72, "c"], wings: [.7, 0, .05, "#ffb52e", .45], top: .95 },
  /* three stacked windows */
  stax: { still: [p(box(1.36, .42, .88, .17), "clay", "v", [.05, -.33, 0]), p(box(1.04, .36, .78, .15), "gloss", "s", [-.11, .07, 0]), p(box(1.3, .7, .9, .2), "clay", "w", [.05, .61, 0]), p(box(1.06, .42, .06, .028), "gloss", "k", [.05, .55, .445]), ...["c", "y", "g"].map((c, i) => p(small, "gloss", c, [-.42 + i * .13, .855, .43], .042)), p(box(.5, .07, .05, .02), "clay", "y", [.32, -.26, .44]), p(box(.28, .07, .05, .02), "clay", "s", [.43, -.4, .44]), ...legs(.26, -.52, "c")],
    eyes: [[-.17, .57, .42, .155, "s", -.3], [.27, .57, .42, .155, "s", -.3]], beak: [.05, .44, .47, .66, "c"], wings: [.68, -.1, 0, "v", .15], top: .97, lidC: "k" },
  /* a crystal with an idea inside */
  prism: { still: [p(new THREE.IcosahedronGeometry(.74, 0), "crystal", "w", [0, .13, 0], [.84, 1.18, .84], [0, .3, 0]), p(new THREE.OctahedronGeometry(.3, 0), "gloss", "y", [0, -.12, 0], [1, 1.2, 1]), p(new THREE.TorusGeometry(.235, .026, 10, 34), "gloss", "#e9a91c", [.19, .34, .66]), p(cyl, "gloss", "#e9a91c", [.43, .06, .62], [.009, .52, .009], [0, 0, .22]), ...legs(.17, -.45, "u")],
    eyes: [[-.19, .32, .47, .17, "u", .05], [.19, .34, .47, .19, "u", -.25]], beak: [0, .08, .55, .74, "p"], wings: [.62, .02, 0, "lilac", .3], top: 1.02, lidC: "#b39af5",
    live: [{ parts: [0, 1, 2].map(i => p(new THREE.OctahedronGeometry(.095 - i * .015, 0), "gloss", ["y", "p", "s"][i], [Math.cos(i * 2.1) * .92, .25 + i * .22, Math.sin(i * 2.1) * .92])), at: [0, 0, 0], tick: (o, t) => { o.rotation.y = t * .8; } }] },
  /* a soft star with its shades pushed up */
  nova: { still: [p(starBody, "gloss", "p", [0, .13, 0]), ...[-1, 1].map(s => p(ball, "gloss", "k", [s * .19, .5, .3], [.17, .125, .06], [-.45, 0, s * .1])), p(cyl, "gloss", "k", [0, .52, .33], [.02, .12, .02], [0, 0, Math.PI / 2]), ...[[-.42, .2], [.44, .22], [-.24, -.26], [.27, -.24], [.03, -.36]].map(([x, y], i) => p(small, "clay", "w", [x, y + .02, .3 - Math.abs(x) * .18], [.045, .045, .03])), ...legs(.22, -.35, "v")],
    eyes: [[-.17, .24, .3, .16, "v", .25], [.17, .24, .3, .16, "v", .25]], beak: [0, .06, .38, .76, "y"], wings: [.66, .02, 0, "p", .75], top: .98 },
  /* a tall string of beads who never stops talking */
  beads: { still: [p(ball, "gloss", "g", [0, -.36, 0], [.44, .38, .42]), p(ball, "clay", "w", [0, -.02, 0], [.24, .15, .24]), p(ball, "gloss", "k", [.02, .19, 0], [.2, .14, .2]), p(ball, "clay", "y", [-.01, .39, 0], [.19, .13, .19]), p(ball, "gloss", "c", [.02, .57, 0], [.17, .11, .17]), p(ball, "gloss", "g", [0, .85, 0], [.33, .3, .32]), p(new THREE.TorusGeometry(.35, .035, 10, 32, Math.PI), "clay", "k", [0, .87, 0]), ...[-1, 1].map(s => p(cyl, "clay", "k", [s * .36, .83, 0], [.12, .09, .12], [0, 0, Math.PI / 2])), p(cap(.017, .26), "clay", "k", [-.32, .68, .16], 1, [1.15, .3, 0]), p(small, "clay", "c", [-.25, .62, .32], .045), ...legs(.15, -.68, "c")],
    eyes: [[-.135, .93, .22, .125, "g", 0], [.135, .93, .22, .125, "g", 0]], beak: [0, .79, .27, .95, "c"], wings: [.42, -.34, 0, "g", .4], top: 1.16 },
  /* a terrazzo pear with a growth chart for a crest */
  boost: { still: [p(lathe([[0, -.62], [.38, -.58], [.62, -.3], [.55, .06], [.4, .33], [.31, .52], [.16, .68], [0, .7]]), "terrazzo", "g"), ...[[-.2, .2, "y"], [0, .36, "c"], [.2, .54, "v"]].map(([x, h, c]) => p(box(.17, h, .17, .05), "gloss", c, [x, .58 + h / 2 - Math.abs(x) * .25, -.02])), ...legs(.22, -.52, "k")],
    eyes: [[-.18, .33, .27, .16, "c", .05], [.18, .33, .27, .16, "c", .05]], beak: [0, .15, .42, .82, "y"], wings: [.62, -.2, 0, "g", .3], top: 1.1 },
  /* a sleepy cloud under a propeller */
  drift: { still: [[0, .06, .47], [-.45, -.1, .34], [.46, -.08, .36], [-.23, .33, .35], [.24, .31, .32], [0, -.2, .36]].map(([x, y, r]) => p(ball, "clay", "#f4f9ff", [x, y, 0], r)).concat([p(cyl, "clay", "c", [0, .72, 0], [.028, .24, .028]), p(small, "gloss", "y", [0, .87, 0], .07), ...[-.4, 0, .4].map((x, i) => p(lathe([[0, -.13], [.075, -.08], [.06, .03], [0, .15]], 16), "gloss", "s", [x, -.72 - (i % 2) * .14, 0]))]),
    eyes: [[-.18, .16, .36, .165, "s", .55], [.18, .16, .36, .165, "s", .55]], beak: [0, -.02, .43, .74, "c"], wings: [.78, .02, 0, "#dcecff", .8], top: .9, floats: true, lidC: "#cfe3ff",
    live: [{ parts: [p(blade, "gloss", "c", [.32, 0, 0], 1, [.35, 0, 0]), p(blade, "gloss", "v", [-.32, 0, 0], 1, [-.35, 0, 0])], at: [0, .87, 0], tick: (o, t) => { o.rotation.y = t * 7; } }] },
  /* the camera from our logo, all eye */
  shutter: { still: [p(box(1.42, 1, .82, .24), "clay", "u", [0, .12, 0]), p(box(.52, .26, .5, .1), "clay", "u", [0, .68, -.02]), p(cyl, "gloss", "c", [-.45, .67, 0], [.12, .13, .12]), p(box(.26, .15, .06, .028), "gloss", "w", [.49, .47, .4]), p(small, "gloss", "g", [-.54, .47, .4], .055), p(cyl, "gloss", "w", [0, .13, .43], [.48, .22, .48], [Math.PI / 2, 0, 0]), p(cyl, "gloss", "g", [0, .13, .5], [.42, .2, .42], [Math.PI / 2, 0, 0]), p(cyl, "clay", "k", [0, .13, .535], [.355, .16, .355], [Math.PI / 2, 0, 0]), ...[-1, 1].map(s => p(cyl, "clay", "k", [s * .38, -.67, .06], [.05, .66, .05], [0, 0, s * .16])), p(cyl, "clay", "k", [0, -.66, -.2], [.05, .66, .05], [.25, 0, 0]), ...[[-.43, .06], [.43, .06], [0, -.28]].map(([x, z]) => p(small, "clay", "c", [x, -.96, z], [.09, .05, .1]))],
    eyes: [[0, .13, .4, .32, "g", -.35]], beak: [0, -.31, .4, .86, "y"], wings: [.75, .06, 0, "u", .2], top: .86 },
  /* the client's brand, freshly hatched */
  pip: { still: [p(ball, "felt", "y", [0, .02, 0], [.6, .58, .56]), ...[-.35, 0, .35].map((a, i) => p(cap(.035, .2), "felt", "c", [Math.sin(a) * .16, .68, 0], 1, [0, 0, -a])), ...legs(.18, -.45, "c")],
    eyes: [[-.21, .16, .42, .18, "k", -.35], [.21, .16, .42, .18, "k", -.35]], beak: [0, -.03, .5, .8, "c"], wings: [.58, -.05, 0, "#ffb52e", .35], top: .85, lidC: "y" }
};
export const KINDS = ["loop", "puff", "stax", "beads", "boost", "prism", "shutter", "nova", "drift"];

const built = {}, bodies = {}, limbs = {};
const build = k => built[k] ||= (() => {
  const d = CAST[k], still = [...d.still], wing = [];
  d.eyes.forEach(([x, y, z, r]) => still.push(p(small, "gloss", "w", [x, y, z], r)));
  const [bx, by, bz, bs, bc] = d.beak; still.push(p(beakTop, "gloss", bc, [bx, by, bz], bs));
  const [wx, wy, wz, wc, wa] = d.wings, w = s => p(wingG, wc === "lilac" ? "gloss" : "clay", wc, [0, -.2, 0], [s * .24, .3, .24]);
  wing.push([bake([w(-1)]), [-wx, wy + .16, wz], -wa], [bake([w(1)]), [wx, wy + .16, wz], wa]);
  const legsOf = s => { const L = still.filter(q => q.leg === s); if (!L.length) return null; const [hx, hy, hz] = L[0].hip, back = new THREE.Matrix4().makeTranslation(-hx, -hy, -hz); return { at: [hx, hy, hz], b: bake(L.map(q => ({ ...q, m: back.clone().multiply(q.m) }))) }; };
  const lowC = "#" + col(bc).multiplyScalar(.82).getHexString();
  return { d, still: bake(still), body: () => (bodies[k] ||= bake(still.filter(q => !q.leg))), legs: () => (limbs[k] ||= [legsOf(-1), legsOf(1)].filter(Boolean)), wing, low: bake([p(beakLow, "gloss", lowC, [0, 0, 0], bs)]), live: (d.live || []).map(l => ({ ...l, b: bake(l.parts) })) };
})();

export class Nestling {
  /* rig: true gives legs that walk and wings that can be posed to hold things */
  constructor(kind, { rig = false } = {}) {
    const b = build(kind), d = b.d; this.kind = kind; this.top = d.top; this.floats = d.floats;
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body); this.body.add(meshes(rig ? b.body() : b.still));
    this.legs = rig ? b.legs().map(l => { const g = meshes(l.b); g.position.set(...l.at); this.body.add(g); return g; }) : [];
    this.step = 0; this.pace = 0; this.pose = null; /* pose: [left lift, left forward, right lift, right forward] */
    this.eyes = d.eyes.map(([x, y, z, r, c, rest]) => {
      const e = new THREE.Group(); e.position.set(x, y, z); e.scale.setScalar(r); const i = new THREE.Mesh(iris(c), SURF.gloss), l = new THREE.Mesh(lidG, lid(d.lidC || (["loop", "nova"].includes(kind) ? d.wings[3] : kind === "puff" ? "#ffe9bd" : kind === "beads" || kind === "boost" ? "g" : "u")));
      l.rotation.x = rest - .75; e.add(i, l); this.body.add(e); return { i, l, rest: rest - .75, now: rest - .75 };
    });
    this.wings = b.wing.map(([m, at, a]) => { const g = meshes(m); g.position.set(...at); g.rotation.z = a; this.body.add(g); return { g, a }; });
    this.low = meshes(b.low); this.low.position.set(...d.beak.slice(0, 3)); this.body.add(this.low);
    this.live = b.live.map(l => { const g = meshes(l.b); g.position.set(...l.at); this.body.add(g); return { g, tick: l.tick }; });
    this.blink = rnd(.5, 5); this.rx = this.ry = 0; this.t = rnd(0, 20); this.joy = 0;
  }
  /* move the feet to match distance travelled */
  walk(dist, dt) { this.step += Math.min(dist * 5.2, dt * 11); /* a fast scroll must not make the legs rattle */ this.pace = damp(this.pace, Math.min(1, Math.abs(dist) / Math.max(dt, .001) * 1.6), 10, dt); }
  /* turn towards a point, follow it with the eyes, blink, and flap when happy (joy 0..1) */
  look(tx, ty, x, y, dt, k = 1) {
    const dx = tx - x, dy = ty - y; this.t += dt; this.joy = Math.max(0, this.joy - dt * .9);
    this.ry = damp(this.ry, Math.atan2(dx, 5) * .62 * k, 5, dt); this.rx = damp(this.rx, -Math.atan2(dy, 5) * .4 * k, 5, dt);
    this.body.rotation.x = this.rx; this.body.rotation.y = this.ry;
    this.blink -= dt; if (this.blink < -.15) this.blink = rnd(1.8, 6); const shut = this.blink < 0;
    const ey = clamp(Math.atan2(dx, 2.2) * .55, -.5, .5), ex = clamp(-Math.atan2(dy, 2.2) * .5, -.42, .42);
    for (const e of this.eyes) { e.i.rotation.y = damp(e.i.rotation.y, ey, 10, dt); e.i.rotation.x = damp(e.i.rotation.x, ex, 10, dt); e.now = damp(e.now, shut ? 1.45 : e.rest, 26, dt); e.l.rotation.x = e.now; }
    const j = this.joy, f = Math.sin(this.t * (j > .05 ? 24 : 2.1)) * (j > .05 ? .55 * j + .1 : .07);
    this.wings.forEach((w, i) => {
      const q = this.pose, side = i ? 1 : -1; w.g.rotation.z = damp(w.g.rotation.z, q ? side * q[i * 2] + side * f * .25 : w.a + side * (f + j * .7), q ? 9 : 30, dt); w.g.rotation.x = damp(w.g.rotation.x, q ? -q[i * 2 + 1] : 0, 9, dt);
    });
    if (this.sit) this.legs.forEach((l, i) => { l.rotation.x = damp(l.rotation.x, -1.3 + Math.sin(this.t * 2.2 + i * 2) * .22, 10, dt); });
    else if (this.legs.length) { const v = clamp(this.pace, 0, 1), s = Math.sin(this.step); this.legs.forEach((l, i) => { l.rotation.x = s * (i ? 1 : -1) * .75 * v; }); this.body.position.y = Math.abs(Math.cos(this.step)) * .07 * v; this.body.rotation.z = s * .07 * v; } this.low.rotation.x = .04 + j * .42 * (.6 + .4 * Math.sin(this.t * 17));
    for (const l of this.live) l.tick(l.g, this.t);
  }
}

/* ---------- the nest: woven from coloured straw ---------- */
export const nest = (n = mobile ? 60 : 96) => {
  const r = seeded(11), out = [], tones = ["#e9a45c", "#f6c98b", "c", "y", "#d98a45", "w", "v", "p", "#f6c98b", "mint"];
  for (let i = 0; i < n; i++) {
    const h = (i / n) * .5 - .28, R = .8 + h * .42 + r() * .15, tx = (r() - .5) * .2, tz = (r() - .5) * .2, ph = r() * 6.3, pts = [];
    for (let a = 0; a < 13; a++) { const an = a / 13 * Math.PI * 2, w = Math.sin(an * 3 + ph) * .035; pts.push(new THREE.Vector3(Math.cos(an) * (R + w), h + Math.sin(an) * tz + Math.cos(an) * tx + Math.cos(an * 4 + ph) * .03, Math.sin(an) * (R + w))); }
    out.push(p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), mobile ? 40 : 50, .029 + r() * .029, 5, true), "clay", tones[i % tones.length]));
  }
  for (let i = 0; i < n * .6; i++) { const a = r() * 6.3, h = r() * .5 - .25; out.push(p(cap(.017 + r() * .012, .25 + r() * .25), "clay", tones[(i * 3) % tones.length], [Math.cos(a) * (.98 + h * .35), h, Math.sin(a) * (.98 + h * .35)], 1, [r() * .9 - .45, -a, Math.PI / 2 + r() * 1 - .7])); }
  return meshes(bake(out));
};

/* ---------- an egg in two halves, and a woolly cloud ---------- */
export const egg = () => {
  const prof = Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI; return new THREE.Vector2(Math.sin(a) * .62 * (1 - .12 * Math.cos(a) * -1), -Math.cos(a) * .8); }), zig = (g, s) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - .1) < .055) { const a = Math.atan2(P.getZ(i), P.getX(i)); P.setY(i, .1 + (Math.abs(((a / Math.PI * 7) % 2 + 2) % 2 - 1) - .5) * .17 * s); } return g; };
  const half = t => { const pts = prof.filter(v => t ? v.y >= .1 : v.y <= .1); t ? pts.unshift(new THREE.Vector2(.625, .1)) : pts.push(new THREE.Vector2(.625, .1)); return zig(new THREE.LatheGeometry(pts, 56), 1); };
  SURF.shell ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, map: terrazzo, roughness: .34, clearcoat: .7, side: THREE.DoubleSide }); light(SURF.shell);
  const mk = t => { const g = half(t); g.computeVertexNormals(); return meshes(bake([p(g, "shell", "w")])); };
  return { low: mk(false), top: mk(true) };
};
export const cloud = seedN => { const r = seeded(seedN), out = []; for (let i = 0; i < 7; i++) { const q = (.62 - Math.abs(i - 3) * .12) * (.85 + r() * .4); out.push(p(ball, "clay", "#ffffff", [(i - 3) * .46, q * .72, r() * .3], q)); } return meshes(bake(out)); };

/* soft contact shadow */
const shTex = canvasMap(128, x => { const g = x.createRadialGradient(64, 64, 3, 64, 64, 62); g.addColorStop(0, "rgba(20,26,74,.5)"); g.addColorStop(.5, "rgba(20,26,74,.2)"); g.addColorStop(1, "rgba(20,26,74,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }), shMat = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }), shG = new THREE.PlaneGeometry(2.2, .62);
export const shadow = () => { const o = new THREE.Mesh(shG, shMat.clone()); o.renderOrder = -1; return o; };
