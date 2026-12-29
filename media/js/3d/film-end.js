/* 14. Finale: the camera dives through a giant lens and comes out in the light, where the whole family is waiting. */
import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { $, mobile, reduce, clamp, ease, pop, rnd, mat, mesh, box, heartG, playG, starG, prop_ } from "./engine.js";
import { Film, V, track, path, span, lin, show, rig, casts, floor, Actor, cue } from "./director.js";
import { iris, barrels, element, halo, beam, specks, shot, phone, clapper, lens, flexFrame, card, glow, art, rr, FONT, K } from "./gear.js";

/* the letters are needed only at the end, but asking early means no waiting there */
let font = null; new FontLoader().load(new URL("../../vendor/three/helvetiker_bold.typeface.json", import.meta.url).href, f => { font = f; }, undefined, () => { font = 0; });
new Film("#st-end", "#endPin", function* (st) {
  yield; const S = st.scene, L = rig(st, { at: [-6, 6, 12], power: 150, to: [0, 0, 0], fill: .4 }), night = new THREE.Color("#0b090b"), day = new THREE.Color("#ffb45e"), F = 2.45, Z = -26, Y0 = -2.35;
  yield; const big = new THREE.Group(); S.add(big); const ir = iris(), fr = barrels.front(), md = barrels.mid(), gl = element(.6, .2, .06, "#7a4a86"); md.position.z = -.62; fr.position.z = 0; ir.position.z = -.2; gl.position.z = .26; big.add(casts(ir), casts(fr), casts(md), gl); big.scale.setScalar(F);
  yield; const sun = halo("#ffb45e", 1, 1), core = halo("#fff4e0", 1, 1), ray = beam(1.4, 5.5, 15, "#ffb45e", .55); sun.position.z = core.position.z = -2.2; S.add(sun, core, ray); const dust = specks(mobile ? 70 : 200, 16, 10, 24, .07, ["#ffd9a0", "#fff"], .8); S.add(dust);
  /* things that pour out of the light */
  yield; const mini = () => { const g = new THREE.Group(), a = flexFrame(K.ink), b = flexFrame("#fffaf2"); a.size(2.2, 1.45, .1); b.size(2.06, 1.3, .06); b.position.z = .02; g.add(a, b); [["#17171b", 1.9, .16, 0, .5], ["#ff7a1f", .7, .2, -.55, -.35], ["#8fd0ff", .85, .7, .5, -.1], ["#cdbfff", .9, .3, -.48, .1]].forEach(([c, w, h, x, y]) => g.add(mesh(box(w, h, .06, .03), c, x, y, .11))); return g; };
  yield; const flyers = [shot(0, .9, 1.6, .07), mini(), shot(3, .9, 1.6, .07), clapper(), phone(), shot(4, .9, 1.6, .07), mesh(heartG, "#ff7a1f"), lens(.8), mini(), mesh(playG, "#8fd0ff"), shot(6, .9, 1.6, .07), mesh(starG, "#ffb03a")].map((o, i) => { S.add(casts(o)); const a = i * 2.4; return { o, a, r: 1.5 + (i % 3) * .75, d: i * .013, s: [1, .8, 1, .7, .8, 1, .45, .8, .8, .45, 1, .5][i], w: rnd(-2, 2) }; });
  /* the other side */
  yield; const gnd = floor(st, "#ffb45e", { y: Y0 }); gnd.position.z = Z; const word = new THREE.Group(), LT = []; S.add(word); let ready = false, W0 = 1;
  while (font === null) yield "wait";
  if (font) {
    const side = mat("#c94a08"), put = (ch, i, x, row) => { const g = new TextGeometry(ch, { font, size: 1, depth: .42, curveSegments: mobile ? 5 : 10, bevelEnabled: true, bevelThickness: .05, bevelSize: .03, bevelSegments: 4 }); g.computeBoundingBox(); const b = g.boundingBox, m = casts(new THREE.Mesh(g, i < 5 ? [mat("#17171b", { roughness: .3 }), mat("#3a3138")] : [mat("#fff6ea", { roughness: .4 }), side])); word.add(m); LT.push({ m, row, x: x - b.min.x, l: x, r: x + b.max.x - b.min.x, t: b.max.y, i }); return x + b.max.x - b.min.x + .09; };
    const two = innerWidth < innerHeight * .85; let x = 0; const end = [0, 0]; for (const [i, ch] of [..."PixelNest"].entries()) { yield; const row = two && i > 4 ? 1 : 0; if (two && i === 5) x = 0; x = put(ch, i, x, row); end[row] = x - .09; } W0 = Math.max(...end); LT.forEach(l => { const o = (W0 - end[l.row]) / 2 - W0 / 2; l.x += o; l.l += o; l.r += o; l.y = two && l.row === 0 ? 1.7 : 0; }); word.two = two; ready = true;
  }
  yield; const kinds = ["loop", "puff", "stax", "nova", "shutter", "beads", "prism", "boost"], crew = []; for (const k of kinds) { yield; crew.push(new Actor(st, k, .6, false)); } yield; const pip = new Actor(st, "pip", .5), drift = new Actor(st, "drift", .7, false), site = mini(), ph = phone(); S.add(casts(site), casts(ph));
  yield; const h2 = $("#endHead"), fin = $("#endText"), bar = $("#finale .bar"), sec = $("#finale"); let was = 0, dropped = false;
  yield; sec.addEventListener("pointerdown", e => { if (e.target.closest("a")) return; const q = [...crew, pip].map(a => { const s = st.spot(a.root.position); return [Math.hypot(s.x + st.r.left - e.clientX, s.y + st.r.top - e.clientY), a]; }).sort((a, b) => a[0] - b[0])[0]; if (q[0] < 90) q[1].cheer(); });
  yield; const zc = track([[0, 11.6], [.2, 8.6], [.36, 5.4], [.54, -9], [.74, Z + 15], [1, Z + 13.2]]), hole = track([[0, .03], [.12, .05], [.34, 1]]);
  yield;
  return dt => {
    const p = st.scrub(dt), t = reduce ? 4 : st.t, tall = st.tall, open = hole(p), thru = span(p, .4, .56), lit = span(p, .42, .56), past = p > .57;
    S.background.copy(night).lerp(day, lit); if (S.fog) { S.fog.color.copy(S.background); S.fog.near = 14 + lit * 3; S.fog.far = 40 + lit * 6; } prop_(sec, "--lit", lit.toFixed(3)); L.set(.35 + open * .5 + lit * .25); L.key.position.z = 12 + thru * Z; L.key.target.position.set(0, thru * -1, thru * Z); L.fill.intensity = .35 + lit * 1.7; S.environmentIntensity = .35 + .6 * Math.max(open, lit);
    big.visible = p < .6; ir.set(open); big.rotation.z = p * 1.6; md.rotation.z = -p * 3; gl.position.z = .26 + span(p, .2, .36) * 1.4; gl.scale.setScalar(1 + span(p, .24, .38) * 3); gl.visible = p < .34; const glow1 = open * (1 - lit); sun.scale.setScalar(4 + open * 16); core.scale.setScalar(1.5 + open * 7); sun.material.opacity = glow1; core.material.opacity = glow1; sun.visible = core.visible = glow1 > .01; ray.power(glow1); dust.position.z = 4 + thru * Z * .8; dust.rotation.z = t * .02;
    flyers.forEach(f => { const u = lin(p, .25 + f.d, .56 + f.d); f.o.visible = u > 0 && u < 1; if (!f.o.visible) return; const R = f.r * (.25 + u * 1.7); f.o.position.set(Math.cos(f.a + u) * R * (tall ? .6 : 1.25), Math.sin(f.a + u) * R, -9 + u * 21); f.o.scale.setScalar(f.s * Math.min(1, u * 5) * (tall ? .7 : 1)); f.o.rotation.set(f.w * u * 1.2, f.w * u * 2 + (f.o.geometry?.type === "ShapeGeometry" ? 0 : 0), f.w * u); });
    word.visible = ready && p > .4; const z = (tall ? 5.0 : 11.6) / W0, a = span(p, .48, .56); word.position.set(0, Y0 + .04, Z); word.scale.setScalar(z);
    if (ready) LT.forEach((l, i) => { l.m.position.set(l.x, l.y, 0); l.m.scale.y = reduce ? 1 : pop(lin(p, .45 + i * .012, .57 + i * .012)); });
    /* the family drops onto the letters */
    const spots = tall ? [0, 2, 4, 5, 6, 8, 3, 7] : [0, 1, 3, 4, 5, 6, 7, 8], show8 = tall ? 6 : 8;
    crew.forEach((c, i) => { const l = LT[spots[i]]; if (!l || i >= show8) { c.put(0, -50, Z, 0, dt, { grow: 0 }); return; } const u = reduce ? 1 : lin(p, .55 + i * .014, .65 + i * .014), s = tall ? .42 : .62, e = u * u * (3 - 2 * u); c.s = s; const bump = u >= 1 || reduce ? 0 : 0; c.put((l.l + l.r) / 2 * z, Y0 + (l.y + l.t) * z + (1 - e) * 9 + bump, Z + .2 * z, (st.mx || 0) * .2, dt, { grow: u > 0 ? 1 : 0 }); c.see(st.gaze(10), dt); if (u >= 1 && !c.down) { c.down = true; c.cheer(); } if (u < .9) c.down = false; });
    pip.s = tall ? .4 : .56; pip.put((tall ? 1.6 : 3.2) * Math.cos(p * 5), Y0, Z + 2.6, -.2, dt, { grow: a }); pip.see(st.gaze(8), dt); drift.s = tall ? .42 : .7; drift.put((tall ? 1.9 : 5.6) + Math.sin(t * .5) * .3, Y0 + (tall ? 4.6 : 5.2), Z - 1, -.3, dt, { grow: a }); drift.see(st.gaze(10), dt);
    const sx = tall ? 1.9 : 6.4, sy = tall ? 5.0 : 3.7; site.visible = ph.visible = a > .01; site.position.set(-sx, Y0 + sy + Math.sin(t * .9) * .12, Z - 1.6); site.scale.setScalar(a * (tall ? .6 : 1.25)); site.rotation.set(0, .35 + Math.sin(t * .5) * .1, .05); ph.position.set(sx + (tall ? .1 : .4), Y0 + sy - (tall ? .9 : 1) + Math.sin(t * .8 + 2) * .12, Z - .8); ph.scale.setScalar(a * (tall ? .4 : .95)); ph.rotation.set(0, -.4 + Math.sin(t * .6) * .1, -.08); ph.screen.frame(t * 1.5);
    const cz = zc(p); st.shoot([0, track([[.4, 0], [.7, 1.0]])(p) * 1, cz], [0, track([[.4, 0], [.7, .55]])(p), cz - 10], 34, 0, tall ? track([[.5, 0], [.7, -.12]])(p) : track([[.5, 0], [.7, -.085]])(p), dt, .5);
    cue(h2, reduce ? 0 : 1 - span(p, .13, .2)); cue(fin, reduce ? 1 : span(p, .64, .74)); bar.style.transform = "scaleX(" + p.toFixed(4) + ")"; was = p;
  };
}, { bg: "#0b090b", fog: 14, still: 1 });
