/* 4. A website built by hand: the crew brings the pieces, they lock into a browser, and the page refits itself to every screen. */
import * as THREE from "three";
import { $, mobile, reduce, clamp, ease, pop, mesh, box } from "./engine.js";
import { Film, V, track, path, span, lin, show, rig, casts, floor, Actor, cue } from "./director.js";
import { card, glow, art, rr, FONT, K, flexFrame, shot } from "./gear.js";
import { bake, meshes, p as part } from "./cast.js";
import { PATHS } from "./objects.js";

new Film("#st-web", "#webPin", function* (st) {
  yield; const S = st.scene; S.environmentIntensity = .85; rig(st, { at: [5, 9, 9], power: 110, key: "#fff4e6", rim: "#ffffff", fill: 1.5 }); floor(st, "#a6d9ff");
  yield; const site = new THREE.Group(), fr = flexFrame(K.ink), page = casts(flexFrame("#fffaf2")); S.add(site); site.add(casts(fr), page); page.position.z = .03;
  yield; const icon = (x, n, a, b, s, f) => { x.save(); x.translate(a, b); x.scale(s / 24, s / 24); x.fillStyle = f; x.fill(new Path2D(PATHS[n]), "evenodd"); x.restore(); }, T = (x, s, a, b, z, f, w = 800) => { x.fillStyle = f; x.font = w + " " + z + "px " + FONT; x.fillText(s, a, b); };
  /* each piece: size in the texture, how it is drawn, and its place on three screens as [x, y, width] (height follows) */
  yield; const B = [
    ["nav", 900, 70, (x, w, h) => { rr(x, 0, 0, w, h, 20, "#17171b"); T(x, "Your Business", 26, 46, 32, "#fff"); ["Home", "Menu", "Visit"].forEach((s, i) => T(x, s, 520 + i * 105, 45, 25, "#d9d2df", 600)); rr(x, 822, 17, 60, 36, 18, "#ff7a1f"); }, [0, 1.12, 4.5], [0, 1.72, 2.5], [0, 1.72, 1.36]],
    ["title", 560, 260, (x, w, h) => { T(x, "Good things,", 8, 92, 88, "#17171b"); T(x, "made for", 8, 176, 88, "#17171b"); T(x, "you.", 8, 256, 88, "#ff7a1f"); }, [-1.13, .42, 1.95], [0, 1.1, 2.1], [0, .42, 1.2]],
    ["photo", 0, 0, null, [1.12, .06, 2.1], [0, -.02, 2.42], [0, 1.2, 1.3]],
    ["button", 420, 120, (x, w, h) => { rr(x, 0, 0, w, h, 40, "#ff7a1f"); T(x, "Order now", 74, 78, 52, "#17171b"); }, [-1.58, -.33, 1.05], [-.62, -.98, 1.1], [0, -.13, 1.2]],
    ["chat", 420, 120, (x, w, h) => { rr(x, 0, 0, w, h, 40, "#1c9b63"); icon(x, "chat", 36, 28, 62, "#fff"); T(x, "WhatsApp", 116, 78, 50, "#fff"); }, [-.42, -.33, 1.05], [.62, -.98, 1.1], [0, -.51, 1.2]],
    ["c1", 300, 180, (x, w, h) => { rr(x, 0, 0, w, h, 30, "#ffd0ae"); icon(x, "bag", 30, 28, 70, "#17171b"); T(x, "Shop", 30, 152, 40, "#17171b"); }, [-1.52, -1.02, 1.38], [-.84, -1.55, .78], [-.34, -.95, .62]],
    ["c2", 300, 180, (x, w, h) => { rr(x, 0, 0, w, h, 30, "#d9ccff"); icon(x, "star", 30, 28, 70, "#17171b"); T(x, "Reviews", 30, 152, 40, "#17171b"); }, [0, -1.02, 1.38], [0, -1.55, .78], [.34, -.95, .62]],
    ["c3", 300, 180, (x, w, h) => { rr(x, 0, 0, w, h, 30, "#b9e2ff"); icon(x, "pin", 30, 28, 70, "#17171b"); T(x, "Find us", 30, 152, 40, "#17171b"); }, [1.52, -1.02, 1.38], [.84, -1.55, .78], [0, -1.47, .9]]
  ].map(([n, w, h, draw, D, Tb, Ph], i) => { const g = new THREE.Group(); let r; if (draw) { r = h / w; const f = card(1, r, Math.min(.06, r * .3), glow(art(w, h, draw))); f.position.z = .052; if (n !== "title") { const b = casts(mesh(box(1, r, .1, .035), i % 2 ? "#e8e0ef" : "#fffaf2")); b.scale.set(.985, .97, 1); g.add(b); } g.add(f); } else { r = .52; const f = shot(3, 1, r, .05, .1, .38); f.position.z = .052; g.add(casts(mesh(box(1.03, r + .03, .09, .035), "#fffaf2")), f); } S.add(g); return { n, g, i, r, at: [D, Tb, Ph] }; });
  yield; const grid = Array.from({ length: 7 }, (_, i) => { const m = mesh(box(.022, 3, .02, .008), new THREE.MeshBasicMaterial({ color: "#ff7a1f", transparent: true, opacity: .8, toneMapped: false })); site.add(m); return m; });
  yield; const barD = casts(meshes(bake([...["#ff7a1f", "#ffb03a", "#8fd0ff"].map((c, i) => part(new THREE.SphereGeometry(.055, 16, 12), "gloss", c, [i * .17, 0, 0]))]))), foot = casts(meshes(bake([part(box(.5, 1.0, .1, .04), "metal", "#a9acb5", [0, .42, -.12]), part(box(1.9, .07, .9, .03), "metal", "#a9acb5", [0, 0, 0])]))), notch = mesh(box(.34, .07, .02, .008), K.ink); S.add(foot); site.add(barD, notch);
  /* Stax pushes the photo in, Drift flies the menu bar down, Puff brings the button, Nova directs from the roof, Boost cheers */
  yield; const stax = new Actor(st, "stax", .66); yield; const drift = new Actor(st, "drift", .56); yield; const puff = new Actor(st, "puff", .52); yield; const nova = new Actor(st, "nova", .5, false); yield; const boost = new Actor(st, "boost", .5); yield; const prism = new Actor(st, "prism", .5); nova.h.sit = true;
  yield; const P = path([[0, [0, 2.6, 12]], [.18, [-1.6, 2.5, 11.4]], [.42, [1.4, 2.3, 10.6]], [.58, [0, 2.4, 11.6]], [.74, [0, 2.3, 11.2]], [1, [0, 2.3, 10.4]]]), h2 = $("#webHead"), list = [...document.querySelectorAll("#webList li")], bar = $("#web .bar"), sizes = [...document.querySelectorAll("#webSizes span")];
  yield; const e3 = new THREE.Euler(), home = V(0, 0, 0); let was = 0;
  yield;
  return dt => {
    const p = st.scrub(dt), t = reduce ? 3 : st.t, tall = st.tall, k = tall ? .66 : 1, a = span(p, .64, .72), b = span(p, .82, .9), mix = (x, y, z) => (x + (y - x) * a) + (z - (x + (y - x) * a)) * b;
    /* the frame: desktop, tablet, phone; it turns once on the way */
    const w = mix(4.9, 2.86, 1.56), h = mix(3.05, 3.98, 3.98 * .95), rad = mix(.12, .2, .24); fr.size(w + .14, h + .14, rad); page.size(w - .06, h - .06, rad * .8); const y = mix(h / 2 + .75, 2.15, 2.15), spin = span(p, .55, .72) * Math.PI * 2, tw = b * Math.PI * 2; site.position.set(0, y * (tall ? .78 : 1), 0); site.scale.setScalar(k * mix(1, 1, 1.05)); site.rotation.y = spin + tw * span(p, .8, .9) + (reduce ? 0 : Math.sin(t * .6) * .06); site.updateMatrixWorld();
    const open = pop(lin(p, 0, .06) * .4 + (reduce ? 1 : clamp(1 - st.r.top / innerHeight, 0, 1)) * .6 + .0001); fr.scale.setScalar(open); page.scale.setScalar(open); foot.visible = a < .5; foot.position.set(0, .04, -.05); foot.scale.setScalar(k * (1 - a * 2) + .001); foot.rotation.y = site.rotation.y; notch.visible = b > .6; notch.position.set(0, h / 2 - .02, .1); barD.position.set(-w / 2 + .25, h / 2 - .16, .12); barD.visible = a < .3 && open > .9;
    grid.forEach((m, i) => { const g = show(p, .05 + i * .006, .1 + i * .006, .4, .48); m.position.set((i - 3) * .75, -.1, .12); m.scale.set(1, Math.max(.001, g * .95), 1); m.visible = g > .01; });
    /* pieces come in one by one */
    B.forEach(({ n, g, i, r, at }) => { const t0 = [.1, .2, .26, .38, .42, .44, .46, .48][i], u = reduce ? 1 : span(p, t0, t0 + (i === 2 ? .15 : .09)), W = mix(at[0][2], at[1][2], at[2][2]), X = mix(at[0][0], at[1][0], at[2][0]), Y = mix(at[0][1], at[1][1], at[2][1]);
      home.set(X, Y, .14); site.localToWorld(home); let f;
      if (n === "nav") f = V(-5 + 5 * u, 6.2, .6); else if (n === "photo") f = V((4.6 - 3.2 * lin(u, 0, .6)) * (tall ? .6 : 1), W * r * k / 2 + .02, 1.25); else if (n === "button" || n === "chat") f = V((-4.6 + u * 2) * (tall ? .6 : 1), 1.0, 1.6); else f = V((i % 2 ? -1 : 1) * 6 * (tall ? .6 : 1), 3.4 + i * .2, 2.2);
      const m = n === "photo" ? span(u, .55, 1) : u; f.lerp(home, m); if (n !== "photo") f.y += Math.sin(m * Math.PI) * .5; g.position.copy(f); g.scale.setScalar(Math.max(.001, W * k * (reduce ? 1 : lin(p, t0 - .03, t0) || .001))); g.scale.z = k; e3.set((1 - m) * (n === "photo" ? 0 : .8), site.rotation.y + (1 - m) * (n === "photo" ? -.0 : i % 2 ? 1.4 : -1.4), 0); g.rotation.copy(e3); g.visible = reduce || p > t0 - .03; });
    /* crew */
    const ph = B[2].g.position, u2 = span(p, .26, .41), pushing = u2 < .56, sx = pushing ? ph.x + 1.25 * k + .25 : 3.4 * (tall ? .52 : 1); stax.put(p < .26 ? 6 * (tall ? .7 : 1) : pushing ? sx : 2.35 * (tall ? .62 : 1), 0, 1.35, pushing ? -Math.PI / 2 : -.5, dt, { lean: 0 }); stax.h.pose = pushing && p > .24 ? [.5, 1.55, .5, 1.55] : [.3, .2, .3, .2]; stax.see(p < .5 ? ph : V(0, 2.2, 0), dt);
    const u0 = span(p, .1, .19), nv = B[0].g.position; drift.put(p < .2 ? nv.x : (tall ? 1.5 : 3.1) + Math.sin(t * .5) * .3, p < .2 ? nv.y + .15 : (tall ? 4.2 : 3.6), p < .2 ? nv.z + .1 : -.4, p < .2 ? 0 : -.4, dt, { ground: 0 }); drift.see(st.gaze(), dt, .7);
    const u3 = lin(p, .36, .44); puff.put((-4.6 + u3 * 2.5) * (tall ? .6 : 1), 0, 1.75, u3 < 1 && u3 > 0 ? 1.4 : .6, dt); puff.h.pose = u3 > 0 && u3 < 1 ? [2.2, .4, 2.2, .4] : [.3, .1, .3, .1]; puff.see(p < .5 ? B[3].g.position : V(0, 2.2, 0), dt);
    const roof = site.position.y + (h / 2 + .07) * k; nova.put(-.95 * mix(1, .7, .35) * k, roof + (p > .55 && p < .72 || p > .8 && p < .9 ? .5 : 0) * Math.sin(lin(p, p > .8 ? .8 : .55, p > .8 ? .9 : .72) * Math.PI) * 2, 0, .1, dt, { grow: pop(lin(open, .8, 1)) }); nova.h.pose = p > .1 && p < .5 ? [1.4, .6 + Math.sin(t * 3) * .4, .4, .4] : [.3, .3, .3, .3]; nova.see(p < .5 ? ph : st.gaze(), dt);
    boost.put((tall ? 1.5 : 3.2), 0, -.6, -.5, dt); boost.see(V(0, 2.2, 0), dt); prism.put(1.3, 0, 2.6, -.4, dt, { grow: tall ? 0 : span(p, .86, .9) }); prism.see(p > .5 ? V(0, 2, 0) : st.gaze(), dt);
    const now = p > .92 ? 3 : p > .74 ? 2 : p > .53 ? 1 : 0; if (now > was && !reduce) [stax, puff, nova, boost, prism, drift].forEach(q => q.cheer()); was = now;
    const c = [...P(p)]; st.shoot(c, [0, 2.2, 0], 31, tall ? 0 : .155, tall ? -.17 : 0, dt, .7); bar.style.transform = "scaleX(" + p.toFixed(4) + ")"; const s = p < .66 ? 0 : p < .84 ? 1 : 2; sizes.forEach((e, i) => e.classList.toggle("on", i === s)); $("#webSizes").style.opacity = span(p, .5, .56).toFixed(2);
    const n = Math.floor(lin(p, .08, .5) * (list.length + .99)); list.forEach((l, i) => l.classList.toggle("on", reduce || i < n));
  };
}, { bg: "#9bd6ff", fog: 18, still: .56 });
