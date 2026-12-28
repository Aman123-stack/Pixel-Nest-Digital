/* 7. The crew at work. Every member has a station; the two buttons put them to work and switch gravity off. */
import * as THREE from "three";
import { $, mobile, reduce, clamp, damp, rnd, pop, mesh, box, group, dot, G } from "./engine.js";
import { Film, V, span, lin, rig, casts, floor, blob, Actor } from "./director.js";
import { cinemaCamera, tripod, caseBox, laptop, lens, clapper, phone, beam, halo, shot, card, glow, art, rr, reflector, K } from "./gear.js";
import { shadow } from "./cast.js";

new Film("#st-crew", "#crew", function* (st) {
  yield; const S = st.scene, sec = $("#crew"); S.environmentIntensity = .85; rig(st, { at: [-3, 11, 10], power: 150, key: "#fff3e4", rim: "#ffffff", to: [0, 1, 0], fill: 1.35 }); floor(st, "#ffd3b4");
  /* order matches the crew buttons: Loop, Puff, Stax, Beads, Boost, Prism, Shutter, Nova, Drift */
  yield; const kinds = ["loop", "puff", "stax", "beads", "boost", "prism", "shutter", "nova", "drift"], size = [.66, .6, .7, .62, .56, .6, .64, .72, .6];
  yield; const wide = [[-1.75, 0, .75, -.1], [-.5, 1.0, -1.5, .1], [2.35, 0, .1, -.2], [3.7, 0, 1.4, -.3], [5.3, 1.02, -.6, -.35], [-3.95, 0, 1.5, .35], [-6.3, .62, -.7, .75], [.8, 0, 1.6, 0], [4.0, 2.35, -1.8, -.3]];
  yield; const high = [[-1.35, 0, 1.1, .2], [-1.45, 1.5, -1.3, .2], [1.35, 0, -.1, -.2], [1.3, 0, 2.0, -.3], [1.5, 1.62, -1.6, -.3], [-.1, 0, -.2, .1], [-1.35, 0, 3.2, .3], [.1, 0, 2.3, 0], [.2, 4.6, -1.2, 0]];
  /* everything that can lose its weight */
  yield; const free = []; let weight = true; const item = (o, h = 0) => { const q = { o, y: 0, v: 0, r: 0, s: rnd(-.7, .7), up: rnd(.5, 2.4), ph: rnd(0, 6), h }; free.push(q); return q; };
  yield; const A = [], props = []; for (const [i, k] of kinds.entries()) { yield; const a = new Actor(st, k, size[i]); a.w = item(a.root); a.i = i; A.push(a); }
  /* prop, owner, offset [x,y,z], turn, scale, shown on phones */
  yield; const prop = (o, i, at, ry = 0, s = 1, ph = true) => { o.scale.setScalar(s); S.add(casts(o)); const q = { o, i, at, ry, s, ph, w: item(o), a: V(0, 0, 0), rx: o.rotation.x }; props.push(q); return q; };
  yield; const scrT = art(612, 372, () => {}), scr = (n = 0) => scrT.redraw((x, w, h) => { x.fillStyle = "#19171d"; x.fillRect(0, 0, w, h); ["#ff7a1f", "#ffb03a", "#8fd0ff", "#cdbfff", "#ff7a1f"].forEach((c, k) => { const l = 60 + (k * 37) % 70; rr(x, 20 + k * 116, 210, l + 20, 44, 8, c); rr(x, 50 + k * 104, 262, 60 + (k * 53) % 40, 30, 8, "#fff1d6"); }); for (let k = 0; k < 56; k++) { const v = 6 + Math.abs(Math.sin(k * .8 + n) * 22 + Math.sin(k * .33) * 14); x.fillStyle = "#7fdcb0"; x.fillRect(20 + k * 10.3, 328 - v / 2, 6, v); } rr(x, 236, 18, 140, 176, 10, "#ff9a4a"); x.fillStyle = "#19171d"; x.beginPath(); x.moveTo(286, 76); x.lineTo(336, 106); x.lineTo(286, 136); x.fill(); x.fillStyle = "#fff"; x.fillRect(20 + (n * 60) % 570, 200, 4, 156); }); scr();
  yield; prop(caseBox(1.25, .62, .95), 0, [-1.05, .31, 0], .2, 1); const lap = laptop(glow(scrT)); prop(lap, 0, [-1.05, .66, .05], .3, .38);
  yield; prop(caseBox(1.5, 1.0, 1.1), 1, [0, -.5, 0], .1, 1, false); const pic = shot(3, 1.15, 1.5, .06, .1, .84), grey = card(1.15, 1.5, .06, new THREE.MeshBasicMaterial({ color: "#fff6ea", transparent: true, toneMapped: false })); grey.position.z = .012; pic.add(casts(mesh(box(1.25, 1.6, .06, .03), "#fffaf2", 0, 0, -.045)), grey); prop(pic, 1, [1.2, .95, .15], -.3, 1);
  yield; const blocks = [["#8fd0ff", 1.5, .42], ["#fffaf2", 1.5, .55], ["#ff7a1f", 1.5, .3]].map(([c, w, h], i) => prop(casts(mesh(box(w, h, .42, .07), c)), 2, [0, [.21, .7, 1.13][i], 1.15], 0, .8)); blocks.forEach((b, i) => { b.at[0] = 0; b.k = i; });
  yield; const cell = phone(); cell.position.set(0, 0, 0); A[3].holds(cell, .3, [.42, .2, .1], [-.15, -.35, 0]); const talk = [0, 1, 2].map(i => { const g = group(mesh(box(.75, .46, .2, .1), ["#ffffff", "#ff7a1f", "#8fd0ff"][i]), ...[-.18, 0, .18].map(x => dot(.05, "#17171b", x, 0, .12))); S.add(casts(g)); return g; });
  yield; const cols = [0, 1, 2].map(i => prop(casts(mesh(box(.62, 1, .62, .08), ["#ffb03a", "#ff9238", "#ff7a1f"][i])), 4, [(i - 2) * .7, 0, 0], 0, 1)); cols.forEach((c, i) => { c.bar = [.4, .7, 1][i]; });
  yield; const gl = lens(1.1); A[5].holds(gl, .5, [0, .25, .2], [.1, .5, 0]);
  yield; prop(caseBox(1, .62, .9), 6, [0, -.31, 0], .75, 1, false); prop(tripod(1.75), 6, [1.35, -.62, 1.15], 0, 1, false); const cam = cinemaCamera({ matte: false }); prop(cam, 6, [1.35, 1.8, 1.15], .75, .6, false); const flash = halo("#fff", 7, 0); S.add(flash);
  yield; const clap = clapper(); A[7].holds(clap, .5, [.1, -.1, .15]); const server = phone(); A[8].holds(server, .4, [0, -1.35, -.6], [0, 0, 1.4]);
  yield; const pose = [[.5, 1.5, .5, 1.5], [.3, .2, 1.9, .6], [.5, 1.5, .5, 1.5], [.3, .3, .7, 1.3], [.6, .2, .6, .2], [.9, 1.3, .9, 1.3], [.2, 1.2, .2, 1.2], [.4, 1.3, .4, 1.3], [.3, .4, .3, .4]]; A.forEach((a, i) => { a.h.pose = pose[i]; });
  yield; const pick = beam(.5, 1.5, 9, "#ffffff", .5), ring = mesh(new THREE.TorusGeometry(1, .045, 10, 60), "#ff6a1f"); pick.rotation.x = Math.PI / 2; ring.rotation.x = Math.PI / 2; S.add(pick, ring); const spotAt = V(0, 0, 0);
  let cur = 0, work = 99, sn = 1; addEventListener("x:crew", e => { cur = e.detail; A[cur].cheer(); });
  yield; addEventListener("x:grav", e => { weight = !!e.detail; free.forEach(q => { q.v = weight ? 0 : rnd(.8, 2); }); if (!weight) A.forEach(a => { a.h.joy = 1; }); });
  yield; addEventListener("x:work", () => { work = 0; A.forEach(a => a.cheer()); });
  yield; sec.addEventListener("pointerdown", e => { if (e.target.closest("button,a")) return; const q = A.map((a, i) => { const s = st.spot(a.root.position), n = st.spot(V(a.root.position.x, a.root.position.y + a.s, a.root.position.z)); return [Math.hypot(s.x + st.r.left - e.clientX, s.y + st.r.top - e.clientY) / Math.max(20, s.y - n.y), i]; }).sort((a, b) => a[0] - b[0])[0]; if (q[0] < 1.25) window.__pnCrew(q[1]); });
  yield;
  return dt => {
    const t = reduce ? 2 : st.t, tall = st.tall, at = tall ? high : wide, on = lin(work, 0, .3) * (1 - lin(work, 5.5, 6.2)), p = st.scrub(dt); work += dt; const w = on > 0 ? work : 0, beat = Math.abs(Math.sin(work * 6));
    for (const q of free) { if (!weight) { q.v += ((q.up + Math.sin(t * .7 + q.ph) * .35 - q.y) * .9 - q.v * .8) * dt; q.y += q.v * dt; q.r += q.s * dt * .8; } else if (q.y > 0 || q.v) { q.v -= 15 * dt; q.y += q.v * dt; if (q.y <= 0) { q.y = 0; q.v = q.v < -1.5 ? -q.v * .32 : 0; } q.r = damp(Math.atan2(Math.sin(q.r), Math.cos(q.r)), 0, 5, dt); } if (reduce) { q.y = weight ? 0 : q.up; q.r = weight ? 0 : q.s; } }
    /* stations */
    const grow = 1 + on * .55 * (reduce ? 1 : .6 + .4 * Math.sin(work * 3)), top4 = cols[2].bar * grow;
    A.forEach((a, i) => { let [x, y, z, f] = at[i]; const n = a.w; if (i === 4) y = (tall ? at[4][1] - 1.02 : 0) + top4; if (i === 2 && on) z -= .12 * beat * on; if (i === 6 && !tall) y = .62; a.put(x, y + n.y, z, f + n.r * .6, dt, { ground: weight || y > .3 ? y : 0, spin: n.r }); if (a.sh) a.sh.visible = n.y < 2.5; a.here = V(x, y + n.y, z); if (on && (i === 0 || i === 3 || i === 8)) a.h.joy = Math.max(a.h.joy, .35);
      const look = i === cur && work > 6 ? st.gaze() : i === 5 ? V(x, y + .8, z + 1) : i === 0 && on ? V(x - 1.2, .9, z + .6) : i === 1 && on ? V(x + 1, y + 1, z + .4) : st.gaze(); a.see(look, dt); });
    A[1].h.pose[2] = 1.9 + (on ? Math.sin(work * 9) * .5 : 0); A[1].h.pose[3] = .6 + (on ? Math.cos(work * 9) * .6 : 0); [0, 2].forEach(i => { A[i].h.pose[1] = 1.4 + on * Math.sin(work * 16) * .35; A[i].h.pose[3] = 1.4 - on * Math.sin(work * 16) * .35; }); A[8].h.pose[1] = .4 + on * .8;
    props.forEach(q => { const [x, y, z] = at[q.i], o = q.o; o.visible = !tall || q.ph; if (!o.visible) return; let yy = y + q.at[1]; if (q.bar) { const h = q.bar * grow; o.scale.set(1, h, 1); yy = (tall ? y - 1.02 : 0) + h / 2; } let ox = q.at[0], oz = q.at[2]; if (q.k !== undefined) { const u = on ? clamp(work * 1.1 - q.k * .7, 0, 1) : 1, b = on ? pop(u) : 1; ox += (1 - b) * 2.2; yy = q.at[1] * .8 + (1 - b) * 1.2; } o.position.set(x + ox, yy + q.w.y, z + oz); o.rotation.set(q.w.r * .5, q.ry + q.w.r * .7, q.w.r); });
    if (on && Math.floor(work * 12) !== Math.floor((work - dt) * 12)) scr(work * 4); grey.material.opacity = on ? 1 - lin(work, .3, 3) : 0; gl.rotation.z = on ? work * 5 : t * .4; clap.arm.rotation.z = on ? .7 * Math.max(0, Math.sin(work * 5)) : .25; cam.rotation.y += on * Math.sin(work * 2) * .5; cam.setIris(on ? .3 + .7 * beat : .6);
    flash.visible = !tall && on > 0 && work % 1.1 < .12; flash.material.opacity = 1; flash.position.copy(cam.position).add(V(1, .1, 1));
    talk.forEach((g, i) => { const u = on ? (work * .55 + i / 3) % 1 : 0, h = A[3].here; g.visible = on > 0; g.position.set(h.x + .5 + Math.sin(u * 5 + i) * .25, h.y + 1.1 + u * 1.7, h.z + .3); g.scale.setScalar(Math.sin(u * Math.PI) * .8 + .001); g.rotation.z = Math.sin(u * 6 + i) * .15; });
    /* a light finds the chosen one */
    const h = A[cur].here; spotAt.lerp(h, reduce ? 1 : 1 - Math.exp(-7 * dt)); pick.position.set(spotAt.x, spotAt.y + 8.9, spotAt.z); ring.position.set(spotAt.x, spotAt.y + .04, spotAt.z); ring.scale.setScalar(size[cur] * 1.15 * (1 + (reduce ? 0 : Math.sin(t * 4) * .04))); ring.scale.z = .6; ring.visible = weight;
    st.shoot([(p - .5) * 3, tall ? 3.3 : 2.7, tall ? 14 : 15.5], [0, tall ? 2.1 : 1.5, 0], tall ? 27 : 30, 0, tall ? -.24 : -.2, dt, .9);
  };
}, { bg: "#ffc9a8", fog: 22, still: .5 });
