/* 1. Opening film: a cinema camera comes out of the dark, comes apart on the scroll, and goes back together. */
import * as THREE from "three";
import { $, clamp, damp, mobile, reduce, ease, pop } from "./engine.js";
import { Film, V, track, path, span, lin, show, rig, casts, floor, Actor, cue } from "./director.js";
import { cinemaCamera, caseBox, spotlight, softbox, beam, specks, halo, clapper, lens, tripod, K } from "./gear.js";

new Film("#st-hero", "#heroPin", function* (st) {
  yield; const S = st.scene, L = rig(st, { at: [4.5, 8, 6], power: 125, to: [0, 1.4, 0] }), bare = new URLSearchParams(location.search).has("still"); if (bare) S.background = null;
  if (!bare) floor(st, "#3a2a20");
  /* set */
  yield; const cam = casts(cinemaCamera()), rigG = new THREE.Group(), box = casts(caseBox(2.1, .7, 2.2)); box.position.y = .35; cam.position.y = 1.74; rigG.add(box, cam); S.add(rigG);
  yield; const top = beam(.5, 3.4, 9.5, K.gold, .3); top.position.set(1.5, 9.4, -1.6); top.lookAt(V(0, .4, 0)); S.add(top);
  yield; const A = spotlight(3.5, K.gold, 7), B = spotlight(3.1, "#ffd2a0", 6), so = softbox(3.4); A.position.set(-4.6, 0, -3.2); B.position.set(5.2, 0, -3.4); so.position.set(1.4, 0, -6); [A, B, so].forEach(o => { casts(o); S.add(o); }); A.head.lookAt(V(0, 1.6, 0)); B.head.lookAt(V(0, 1.4, 0)); so.head.lookAt(V(0, 2, 2)); if (mobile) so.visible = false;
  yield; const dust = specks(mobile ? 60 : 170, 13, 7, 9, .05, ["#ffd9a0", "#fff", "#ff9a4a"], .75), bokeh = specks(mobile ? 12 : 26, 32, 9, 5, 1.9, ["#ff8a2a", "#ffb35a", "#7fb8ff", "#ff6a2a"], .2); dust.position.y = 2.6; bokeh.position.set(0, 4, -13); S.add(dust, bokeh); if (bare) bokeh.visible = dust.visible = top.visible = false;
  yield; const spareA = casts(lens(.8)), spareB = casts(lens(1.25)); spareA.rotation.x = spareB.rotation.x = -Math.PI / 2; spareA.position.set(2.6, 0, -.6); spareB.position.set(3.3, 0, .5); spareA.scale.setScalar(.5); spareB.scale.setScalar(.56); S.add(spareA, spareB);
  /* crew: Prism studies the glass, Loop rides the lens, Drift flies round it, Shutter works the viewfinder, Nova directs */
  yield; const prism = new Actor(st, "prism", .56); yield; const loop = new Actor(st, "loop", .4, false); yield; const drift = new Actor(st, "drift", .46); yield; const shut = new Actor(st, "shutter", .5, false); yield; const nova = new Actor(st, "nova", .56), stand = casts(caseBox(.9, .95, .9)); stand.position.y = .475; S.add(stand);
  yield; const clap = clapper(); nova.holds(clap, .42, [.1, -.1, .18]); const crew = [prism, loop, drift, shut, nova]; nova.h.pose = [.5, 1.2, .5, 1.2];
  yield; st.el.closest("section").addEventListener("pointerdown", e => { if (e.target.closest("a,button")) return; const q = crew.map(a => { const s = st.spot(a.root.position); return [Math.hypot(s.x - e.clientX + st.r.left, s.y - e.clientY + st.r.top), a]; }).sort((a, b) => a[0] - b[0])[0]; if (q[0] < 90) q[1].cheer(); });
  /* page parts */
  yield; const h1 = $(".hero-t"), mid = $("#heroMid"), end = $("#heroEnd"), bar = $("#top .bar"), tags = [...document.querySelectorAll("#heroTags span")], tagOn = ["body", "rear", "iris", "mid", "front", "matte"].map(k => cam.parts[k]);
  yield; const P = path([[0, [2.7, 2.35, 9.6]], [.12, [2.2, 2.2, 8.6]], [.3, [-.6, 2.4, 13.8]], [.44, [-2.6, 2.7, 13.2]], [.56, [-3.0, 1.9, 5.6]], [.66, [-1.6, 2.6, 8.4]], [.84, [1.4, 2.1, 9.8]], [1, [0, 2.2, 13]]]);
  yield; const Q = path([[0, [0, 1.62, 0]], [.12, [0, 1.62, 0]], [.3, [-1.5, 1.6, .9]], [.44, [-1.7, 1.6, 1]], [.56, [-1.1, 1.8, 1.4]], [.66, [-.7, 1.7, .8]], [.84, [0, 1.6, 0]], [1, [0, 1.95, 0]]]);
  yield; const turn = track([[0, -.62], [.12, -.7], [.3, -1.28], [.46, -1.16], [.6, -.62], [.7, -.8], [.86, -6.6], [1, -6.72]]), boom = track([[.13, 0], [.33, 1], [.6, 1], [.8, 0]]), hole = track([[0, .35], [.4, .1], [.5, 1], [.6, .22], [.72, .8], [1, .6]]), sx = track([[0, .2], [.13, .17], [.24, 0], [1, 0]]);
  yield; const at = V(0, 0, 0); let shown = 0, p0 = 0, last = 0; if (bare) st.t = 20;
  yield;
  return dt => {
    if (!shown && st.tick && (shown = 1)) document.documentElement.classList.add("live3d");
    const p = st.scrub(dt), t = reduce ? 20 : st.t, tall = st.tall, go = ease(t / 2.2), k = boom(p);
    /* the light finds the camera first, then the rest of the set wakes up */
    const flick = t < 1.1 ? (Math.sin(t * 40) > -.2 ? 1 : .55) : 1; L.set(Math.max(.03, span(t, .15, 1.3) * flick)); top.power(span(t, .05, .9) * flick * (1 - k * .5)); A.power(span(t, 1.0, 1.5)); B.power(span(t, 1.35, 1.9)); so.power(span(t, 1.7, 2.3) * .7);
    S.environmentIntensity = .12 + .95 * span(t, .3, 1.9);
    rigG.rotation.y = turn(p) + (1 - go) * -1.7 + (reduce ? 0 : Math.sin(t * .4) * .05 * (1 - k)); cam.explode(k, t * 1.1); cam.setIris(hole(p)); cam.position.y = 1.74 + k * .22; box.scale.setScalar(1);
    rigG.updateMatrixWorld();
    const pt = (o, x, y, z) => at.set(x, y, z).applyMatrix4(o.matrixWorld);
    /* Prism walks in, then follows the front glass as it slides out, one wing up to touch it */
    let q = pt(cam.parts.front, 1.12, 0, .5); const inn = span(t, .9, 2.6), px = q.x + (1 - inn) * -4 + .1, pz = q.z + .55 + (1 - inn) * 1.4, close = 1 - span(p, .78, .9);
    prism.h.pose = [.25, .4, 1.1, 1.3 + (reduce ? 0 : Math.sin(t * 2.2) * .25) * close]; const fx = q.x, fy = q.y, fz = q.z; prism.put(px * close + -1.9 * (1 - close), 0, pz * close + 1.7 * (1 - close), Math.atan2(cam.parts.front.matrixWorld.elements[12] - px, cam.parts.front.matrixWorld.elements[14] - pz) * close, dt); prism.see(V(fx, fy + .3, fz), dt);
    /* Loop sits on the focus ring and rides along */
    q = pt(cam.parts.mid, 0, .79, .28); loop.h.sit = k > .02 && k < .98; loop.put(q.x, q.y + (t < 1.6 ? (1 - span(t, 1, 1.6)) * 4 : 0), q.z, rigG.rotation.y % 6.283 + 1.1 * k + .5, dt, { grow: span(t, 1, 1.3) }); loop.see(st.gaze(), dt); if (Math.abs(p - p0) > .0005) loop.h.joy = Math.max(loop.h.joy, .25);
    /* Drift circles the body */
    const a = t * .55 + p * 5, R = 2.3 + k * 1.5; drift.put(Math.cos(a) * R - k * .6, 2.6 + Math.sin(a * 1.7) * .4 + (1 - span(t, 1.2, 2.6)) * 4, Math.sin(a) * R * .8, Math.atan2(-Math.cos(a), -Math.sin(a)) * .5, dt, { ground: 0 }); drift.see(V(0, 1.7, 0), dt);
    /* Shutter behind the viewfinder */
    q = pt(rigG, .62, 0, -2.25 - k * 1.2); stand.position.set(q.x, .475, q.z); stand.rotation.y = rigG.rotation.y; shut.put(q.x, .95, q.z, rigG.rotation.y % 6.283, dt, { grow: pop(lin(t, 1.3, 2)) }); shut.h.pose = [.2, 1, .2, 1]; shut.see(V(fx, fy, fz), dt, .6); stand.visible = !tall || p > .12;
    /* Nova calls the shot */
    nova.put(tall ? 1.55 : 2.35 + (1 - span(t, 1.4, 2.8)) * 3, 0, tall ? 1.7 : 1.3, -.55, dt); nova.see(p > .8 ? st.gaze() : V(0, 1.6, 0), dt); const snap = p > .86 ? lin(p, .86, .9) : t < 4 ? lin(t, 2.9, 3.05) : 1; clap.arm.rotation.z = .55 * (1 - snap); if (snap === 1 && last < 1 && !reduce) nova.cheer(); last = snap;
    if (p > .87 && p0 <= .87) crew.forEach(c => c.cheer()); p0 = p;
    dust.rotation.y = t * .02; dust.position.y = 2.6 + Math.sin(t * .3) * .2; bokeh.position.x = -st.mx * .6;
    /* camera move */
    const c = P(p), l = Q(p); c[2] += (1 - go) * 3 + (tall ? k * 3.6 * (1 - span(p, .46, .54)) : 0); st.shoot(c, l, 30, tall ? 0 : sx(p), tall ? track([[0, -.2], [.13, -.18], [.24, .02], [.8, .02], [1, -.12]])(p) : -.15 * span(p, .8, .95), dt, .5 + k * .5);
    cue(h1, 1 - span(p, .07, .15), -40); cue(mid, show(p, .3, .36, .58, .64)); cue(end, span(p, .84, .92)); bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    const on = show(p, .27, .33, .46, .52); tags.forEach((el, i) => { const v = on * span(p, .25 + i * .012, .3 + i * .012); el.style.opacity = v.toFixed(2); if (v < .01) return; tagOn[i].updateMatrixWorld(); const g = pt(tagOn[i], 0, 0, .15); g.y += i % 2 ? -.98 : i ? 1 : .85; const s = st.spot(g); el.style.transform = "translate(" + s.x.toFixed(1) + "px," + s.y.toFixed(1) + "px)"; });
  };
}, { bg: "#0b090b", fog: 13, still: 0 });
