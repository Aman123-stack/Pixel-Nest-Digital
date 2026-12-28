/* 2. The studio: the camera tracks past every station while the lights come on, then pulls back to show it all. */
import * as THREE from "three";
import { $, mobile, reduce, clamp, ease, pop, prop_ } from "./engine.js";
import { Film, V, track, path, span, lin, show, rig, casts, floor, blob, Actor, cue } from "./director.js";
import { cinemaCamera, tripod, gimbal, phone, spotlight, softbox, boomMic, reflector, clapper, lens, caseBox, filmStrip, shot, specks, K } from "./gear.js";

new Film("#st-studio", "#studioPin", function* (st) {
  yield; const S = st.scene, L = rig(st, { at: [3, 8, 8], power: 110, to: [5, 1, 0], fill: .7 }), ground = floor(st, "#6b4227"), night = new THREE.Color("#0b090b"), day = new THREE.Color("#ff9238"), add = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); S.add(casts(o)); return o; };
  /* station 1: camera on sticks */
  yield; add(tripod(1.75), -.2, 0, -.2); const cam = add(cinemaCamera({ matte: false }), -.2, 2.42, -.2, .95, .62); cam.setIris(.6); const step = add(caseBox(1, .62, .9), -1.75, .31, -1.05, .95), shut = new Actor(st, "shutter", .62);
  /* station 2: glass */
  yield; add(caseBox(2, .8, 1), 3.0, .4, -1.7, -.15); const glass = [.8, 1.15, 1.5].map((l, i) => { const o = add(lens(l), 2.35 + i * .66, .8, -1.7, 0, .36); o.rotation.x = -Math.PI / 2; return o; }), prism = new Actor(st, "prism", .55);
  /* station 3: gimbal follows the star of the show */
  yield; const loop = new Actor(st, "loop", .6); yield; const pip = new Actor(st, "pip", .42), gim = gimbal(); loop.holds(gim, .62, [.35, .35, .1]); loop.h.pose = [.4, 1.35, .4, 1.35];
  /* station 4: the phone, the frames, the light */
  yield; const ph = casts(phone()); S.add(ph); const frames = [0, 2, 3, 5, 6, 7].slice(0, mobile ? 4 : 6).map((f, i) => { const g = shot(f, 1.0, 1.78, .08); S.add(g); return g; });
  yield; const puff = new Actor(st, "puff", .62), refl = reflector(); yield; const beads = new Actor(st, "beads", .6), mic = boomMic(2.7); yield; const nova = new Actor(st, "nova", .6), clap = clapper(); puff.holds(refl, .95, [0, .15, .35], [-.25, 0, 0]); puff.h.pose = [.8, 1, .8, 1]; beads.holds(mic, 1, [-.2, 1.05, -.35], [0, Math.PI * .97, -.2]); beads.h.pose = [1.9, .4, 1.9, .4]; nova.holds(clap, .5, [0, -.05, .15]); nova.h.pose = [.4, 1.2, .4, 1.2];
  yield; const lights = [add(spotlight(3.6, K.gold, 6), -3, 0, -2.4), add(softbox(3.3), 4.9, 0, -3.4), add(spotlight(3.8, "#ffd2a0", 6), 8.6, 0, -3.2), add(softbox(3.5), 14.4, 0, -2.4)]; [[.3, 1.6, 0], [5.5, 1, 0], [11, 1.8, 0], [11, 1.8, .4]].forEach((v, i) => lights[i].head.lookAt(V(...v)));
  yield; const strip = filmStrip([[-9, 7, -6], [-2, 6.3, -6], [4, 4.2, -5.4], [9, 5, -6], [15, 3.9, -5], [22, 5, -6]], 1.05); S.add(strip); if (reduce) strip.visible = false; /* the still keeps the headline clear */
  yield; const dust = specks(mobile ? 50 : 150, 24, 6, 8, .05, ["#ffe2b8", "#fff"], .6); dust.position.set(6, 3, 0); S.add(dust);
  yield; const P = path([[0, [-1.4, 2.0, 7.4]], [.2, [1.6, 1.8, 6.2]], [.42, [5.4, 1.6, 6.0]], [.66, [10.6, 1.9, 7.2]], [.78, [11.2, 2.0, 7.0]], [1, [5.4, 3.1, 19.5]]]), Q = path([[0, [-.4, 1.95, 0]], [.2, [1.6, 1.4, 0]], [.42, [5.4, 1.35, 0]], [.66, [10.9, 1.9, 0]], [.78, [11.2, 2.0, 0]], [1, [5.4, 2.1, 0]]]);
  yield; const head = $("#studioHead"), list = [...document.querySelectorAll("#studioList li")], bar = $("#services .bar"), sec = $("#services"); let shot0 = 1;
  yield;
  return dt => {
    const p = st.scrub(dt), t = st.t, tall = st.tall, wave = reduce ? 0 : Math.sin(t * 2);
    /* lights come on one after another; the room turns from black to amber */
    const on = [.02, .24, .46, .6].map((a, i) => span(p, a, a + .05) * (reduce || Math.abs(p - a - .03) > .02 || Math.sin(t * 50) > -.3 ? 1 : .4)); lights.forEach((l, i) => l.power(on[i])); const lit = span(p, .62, .84), k = .35 + (on[0] + on[1] + on[2] + on[3]) * .17;
    S.background.copy(night).lerp(day, lit); S.fog.color.copy(S.background); S.fog.near = 9 + lit * 14; S.fog.far = 26 + lit * 40; ground.material.color.set("#4a2d1b").lerp(day, lit); L.set(k * (1 - lit * .3)); L.fill.intensity = .7 * k + lit * 1.5; L.key.position.x = P(p)[0] + 3; L.key.target.position.x = Q(p)[0]; S.environmentIntensity = .35 + k * .7; prop_(sec, "--lit", lit.toFixed(3));
    /* 1 */
    shut.put(-1.75, .62, -1.05, .95, dt); shut.h.pose = [.2, 1.2, .2, 1.2]; shut.see(V(1.5, 2.2, 1), dt, .5); cam.rotation.y = .95 + Math.sin(p * 9) * .2; cam.setIris(.55 + .35 * Math.sin(p * 30));
    /* 2: Prism lifts a lens and studies it */
    prism.put(2.2 + span(p, .08, .2) * 1.0, 0, -.55, Math.PI * .88 * (1 - span(p, .24, .3)) + .2, dt); const lift = show(p, .12, .2, .4, .5); glass[1].position.set(3.01 + lift * .1, .8 + lift * .95, -1.7 + lift * .5); glass[1].rotation.set(-Math.PI / 2 + lift * 1.4, lift * t * .6 * (reduce ? 0 : 1), 0); prism.h.pose = [1.0 * lift, 1, 1.0 * lift, 1]; prism.see(glass[1].position, dt);
    /* 3: the chick walks its first catwalk and the gimbal never loses it */
    const w = span(p, .22, .6), px = 4.6 + w * 3.9, hop = reduce ? 0 : Math.abs(Math.sin(px * 5)) * .12; pip.put(px, hop, .75 + Math.sin(w * 9) * .35, w > .02 && w < .98 ? 1.35 : .3, dt, { ground: 0 }); pip.see(w > .98 ? st.gaze() : V(px + 4, 1.2, 3), dt); if (w > .97 && shot0 < .97) pip.cheer();
    loop.put(3.1 + w * 3.9, 0, .1, Math.PI / 2 - .25, dt); loop.see(pip.root.position, dt); gim.rotation.z = wave * .06; gim.pan.rotation.y = Math.PI + .35 + Math.sin(w * 9) * .18; gim.roll.rotation.z = -wave * .06; gim.phone.screen.frame(2 + t * 1.5);
    /* 4: the phone rises and the frames gather round it */
    const up = ease(lin(p, .52, .7)); ph.position.set(11.2, -2.2 + up * 4.25, 0); ph.scale.setScalar(1.45); ph.rotation.set(0, (1 - up) * 3 + (reduce ? 0 : Math.sin(t * .7) * .12), 0); ph.screen.frame(t * 1.6); ph.visible = up > 0;
    frames.forEach((f, i) => { const u = pop(lin(p, .6 + i * .015, .72 + i * .015)), a = i / frames.length * 6.283 + p * 3 + (reduce ? 0 : t * .12), R = tall ? 1.75 : 3.0; f.position.set(11.2 + Math.cos(a) * R * u, 2.3 + Math.sin(a * 2) * .5 * u + (reduce ? 0 : Math.sin(t + i) * .06), Math.sin(a) * 2.0 * u - .5); f.scale.setScalar(Math.max(.001, u * .85)); f.rotation.y = Math.cos(a) * -.35; f.visible = u > .01; });
    puff.put(14.1, 0, .5, -1.0, dt); puff.see(V(11.2, 2.2, 0), dt); refl.rotation.x = -.25 + wave * .05; beads.put(8.9, 0, -.5, .5, dt); beads.see(V(11.2, 2, 0), dt);
    nova.put(12.5, 0, 1.6, -.5, dt); nova.see(p > .8 ? st.gaze() : V(11, 1.8, 0), dt); const sn = lin(p, .66, .69); clap.arm.rotation.z = .6 * (1 - sn); if (sn === 1 && shot0 < .69) [nova, puff, beads].forEach(a => a.cheer()); shot0 = p;
    strip.position.x = -p * 2.4; strip.position.y = span(p, .76, .9) * (tall ? 16 : 3); /* clear of the headline */ dust.rotation.y = t * .01;
    const c = [...P(p)], q = [...Q(p)]; if (tall) { const z = span(p, .78, 1); c[2] = c[2] * (1 + .12 * (1 - z)) * (1 - z) + 13 * z; c[0] = c[0] * (1 - z) + 10.6 * z; q[0] = q[0] * (1 - z) + 10.9 * z; } st.shoot(c, q, 32, tall ? 0 : track([[0, .16], [.22, 0], [1, 0]])(p), tall ? -.13 : track([[0, 0], [.25, 0], [.8, -.02], [1, -.07]])(p), dt, .6);
    cue(head, 1 - show(p, .14, .2, .82, .9), -20); bar.style.transform = "scaleX(" + p.toFixed(4) + ")"; const n = p < .12 ? -1 : p > .84 ? 99 : Math.floor((p - .12) / .72 * list.length); list.forEach((l, i) => l.classList.toggle("on", n === 99 || i === n));
  };
}, { bg: "#0b090b", fog: 10, still: 1 });
