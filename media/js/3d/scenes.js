/* PixelNest page scenes. Each Stage draws into its own section and lines up with real page elements ("slots"). */
import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { frame, root, renderer, stages, Stage, Pile, $, C, mat, mesh, group, box, heartG, playG, starG, mouse, mobile, reduce, clamp, damp, rnd, ease, pop, progress, framePoint, setGuide, start } from "./engine.js";
import { Nestling, KINDS, nest, egg, cloud, shadow } from "./cast.js";
import { THINGS } from "./objects.js";
import "./shop.js";
import { guide } from "./guide.js";

/* ---------- actors: any element with data-who or data-thing gets a character or object fitted to it ---------- */
const cast = (st, host) => {
  const all = [...host.querySelectorAll("[data-who],[data-thing]")].map((el, i) => {
    const who = el.dataset.who, h = who ? new Nestling(who) : null, o = h ? h.root : group(THINGS[+el.dataset.thing][1]());
    st.scene.add(o); o.visible = false; let sh = null; if (h && !h.floats && !("float" in el.dataset)) { sh = shadow(); sh.visible = false; st.scene.add(sh); }
    return { el, h, o, sh, float: h ? h.floats || "float" in el.dataset : true, born: -1, hop: 9, near: 0, ph: i * 1.7, depth: +(el.dataset.depth || 0), flip: el.dataset.flip ? -1 : 1, i, x: 0, y: 0 };
  });
  const cheer = a => { a.hop = 0; if (a.h) a.h.joy = 1; };
  addEventListener("x:cheer", e => all.forEach(a => { if (a.el.id === e.detail || a.el.closest("#" + e.detail)) cheer(a); }));
  host.addEventListener("pointerdown", e => { const p = st.at(e.clientX, e.clientY); all.forEach(a => { if (a.born > 0 && Math.hypot(p.x - a.x, p.y - a.y) < a.r) cheer(a); }); });
  return dt => {
    const e = st.eye(), t = st.t;
    for (const a of all) {
      const b = a.el.getBoundingClientRect(); if (!b.width) { a.o.visible = false; if (a.sh) a.sh.visible = false; continue; }
      if (a.born < 0) { if (b.top < innerHeight * .92 && b.bottom > 0) a.born = t + (a.i % 4) * .1; else continue; }
      const s = st.slot(a.el), u = reduce ? 1 : clamp((t - a.born) / .75, 0, 1), g = pop(u); a.o.visible = t >= a.born || reduce; if (!a.o.visible) continue;
      const r = a.r = a.h ? Math.min(s.h / 2.2, s.w / 1.9) : Math.min(s.w, s.h) / 2.3, sc = clamp((b.top + b.height / 2) / innerHeight - .5, -.8, .8);
      const mx = mouse.live ? clamp((mouse.cx / innerWidth - .5) * 2, -1, 1) : 0, my = mouse.live ? clamp((mouse.cy / innerHeight - .5) * 2, -1, 1) : 0;
      a.x = s.x + mx * a.depth * .25; a.y = a.sh ? s.b + r * 1.02 : s.y - sc * a.depth * 1.1 - my * a.depth * .15; /* standing characters keep their feet on the ground */
      const hit = mouse.live && Math.hypot(e.x - a.x, e.y - a.y) < r * .95; if (hit && !a.near && a.hop > .9) cheer(a); a.near = hit;
      a.hop += dt; const j = reduce ? 0 : Math.sin(Math.min(1, a.hop / .55) * Math.PI) * .34, sq = reduce || a.hop > .9 ? 0 : Math.sin(a.hop * 14) * .09 * Math.exp(-a.hop * 3), fl = a.float && !reduce ? Math.sin(t * 1.25 + a.ph) * .09 : 0;
      a.o.position.set(a.x, a.y + (j + fl) * r, a.sh ? 0 : a.depth); a.o.scale.set(r * g * (1 + sq), r * g * (1 - sq), r * g * (1 + sq));
      if (a.h) { a.h.look(e.x, e.y, a.x, a.y, dt); a.o.rotation.z = reduce ? 0 : Math.sin(t * .9 + a.ph) * (a.float ? .09 : .025) + (1 - u) * a.flip; }
      else a.o.rotation.set(reduce ? .12 : Math.sin(t * .8 + a.ph) * .2 + .1 - my * .2, reduce ? -.35 * a.flip : Math.sin(t * .6 + a.ph) * .45 - .2 * a.flip + mx * .35 + (a.hop < .8 ? (1 - a.hop / .8) * 6.28 : 0), Math.sin(t * .5 + a.ph) * .12);
      if (a.sh) { a.sh.visible = true; a.sh.position.set(a.x, a.y - r * 1.0, -r * .8); a.sh.scale.setScalar(r * g * (1 - j * .7)); a.sh.material.opacity = 1 - j; }
    }
  };
};
["#st-duo", "#st-why", "#st-faq", "#st-work", "#st-contact"].forEach(id => new Stage(id, st => cast(st, st.el.parentElement)));

/* ---------- 1. hero: the family in its nest ---------- */
new Stage("#st-hero", st => {
  const poster = $("#heroSlot img"), slot = $("#heroSlot"), world = new THREE.Group(), n = nest(); st.scene.add(world); world.add(n); n.position.set(0, -2.05, 0); n.scale.set(2.75, 2.5, 2.3); n.rotation.x = .3;
  /* who, x, y, z, size, depth of parallax; "f" floats free of the nest */
  const place = [["shutter", .05, -.35, .55, 1.42, 1], ["loop", -1.85, -.5, .15, 1.1, .7], ["puff", 1.9, -.55, .25, 1.05, .8], ["beads", 1.05, 1.1, -1.1, 1.45, .3], ["stax", -1.1, 1.15, -1.2, 1.15, .3], ["nova", -2.95, 1.65, .4, .95, 1.5, "f"], ["drift", 2.75, 2.35, .2, .98, 1.4, "f"], ["boost", -3.05, -2.45, 1.7, 1.0, 1.7], ["prism", 2.75, -2.45, 1.6, .98, 1.7]];
  const L = place.map(([k, x, y, z, r, d, f], i) => { const h = new Nestling(k); world.add(h.root); const sh = z > 1.5 ? shadow() : null; if (sh) world.add(sh); return { h, x, y, z, r, d, f, i, sh, hop: 9, px: 0, py: 0 }; });
  const bits = [[2, -3.75, -.35, .34], [3, 3.35, .75, .3], [0, -.25, 3.35, .32], [13, 3.15, -.55, .22], [9, -3.3, 3.2, .26], [1, 1.1, 3.45, .3]].map(([i, x, y, r], k) => { const o = group(THINGS[i][1]()); world.add(o); return { o, x, y, r, k }; });
  st.el.parentElement.addEventListener("pointerdown", e => { const p = st.at(e.clientX, e.clientY); L.forEach(a => { if (Math.hypot(p.x - a.wx, p.y - a.wy) < a.wr) { a.hop = 0; a.h.joy = 1; } }); });
  /* a still picture of this scene is on the page already: match its pose, then swap it out */
  let shown = 0; if (poster?.naturalWidth) st.t = 6;
  return dt => {
    if (shown < 3 && ++shown === 3) document.documentElement.classList.add("live3d");
    const s = st.slot(slot), e = st.eye(), t = st.t, z = Math.min(s.w / 7.1, s.h / 7.2), sc = clamp(scrollY / innerHeight, 0, 1), mx = mouse.live ? clamp((mouse.cx / innerWidth - .5) * 2, -1, 1) : Math.sin(t * .4) * .3, my = mouse.live ? clamp((mouse.cy / innerHeight - .5) * 2, -1, 1) : 0;
    world.scale.setScalar(z); world.position.set(s.x, s.y - .15 * z, 0); world.rotation.y = damp(world.rotation.y, mx * .1, 3, dt);
    const n0 = ease(t / .9); n.scale.set(2.75 * n0, 2.5 * n0, 2.3 * n0); n.rotation.y = t * .03 + sc * .8;
    for (const a of L) {
      const u = reduce ? 1 : clamp((t - .35 - a.i * .11) / .85, 0, 1), g = pop(u), hit = mouse.live && Math.hypot(e.x - a.wx, e.y - a.wy) < a.wr * .8; if (hit && !a.near && a.hop > 1) { a.hop = 0; a.h.joy = 1; } a.near = hit; a.hop += dt;
      const j = reduce ? 0 : Math.sin(Math.min(1, a.hop / .6) * Math.PI) * .4, fl = reduce ? 0 : Math.sin(t * (a.f ? 1.1 : 1.5) + a.i * 1.3) * (a.f ? .17 : .06);
      const x = a.x + mx * a.d * .16, y = a.y + (1 - ease(u)) * (a.f ? 3 : -2.2) + j + fl - my * a.d * .08 + sc * a.d * (a.f ? 1.7 : .55);
      a.h.root.position.set(x, y, a.z); a.h.root.scale.setScalar(a.r * Math.max(.001, g)); a.h.root.rotation.z = reduce ? 0 : Math.sin(t * .8 + a.i) * (a.f ? .13 : .04) + sc * (a.x < 0 ? .5 : -.5) * a.d * .4;
      a.wx = s.x + x * z; a.wy = s.y + (y - .15) * z; a.wr = a.r * z; a.h.look(e.x, e.y, a.wx, a.wy, dt);
      if (a.sh) { a.sh.position.set(x, a.y - a.r * 1.0, a.z - .7); a.sh.scale.setScalar(a.r * g * (1 - j * .5)); a.sh.material.opacity = (1 - j) * (1 - sc); }
    }
    for (const b of bits) { const g = pop(clamp((t - 1.3 - b.k * .1) / .7, 0, 1)); b.o.position.set(b.x + mx * .3 * (1 + b.k % 3), b.y + (reduce ? 0 : Math.sin(t * .9 + b.k * 2) * .16) + sc * (1 + b.k % 3), .4); b.o.scale.setScalar(b.r * g); b.o.rotation.set(Math.sin(t * .7 + b.k) * .3, Math.sin(t * .5 + b.k * 2) * .7, Math.sin(t * .6 + b.k) * .2); }
  };
});

/* ---------- 3. pick: service objects circle the headline and open out with the scroll ---------- */
new Stage("#st-pick", st => {
  const pin = $("#pickPin"), foot = $(".pick-b"), head = $("#pickHead"), host = st.el.parentElement, ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), portrait = innerWidth < innerHeight * .8;
  const it = THINGS.map(([name, f], i) => { const g = group(f()); st.scene.add(g); return { g, name, i, k: 0, ph: i * 1.9 }; }), act = cast(st, host); let hot = null, held = 0;
  const hit = (cx, cy) => { v2.set((cx - st.r.left) / st.r.width * 2 - 1, -((cy - st.r.top) / st.r.height) * 2 + 1); ray.setFromCamera(v2, st.cam); let o = (ray.intersectObjects(it.map(x => x.g), true)[0] || {}).object; while (o && !it.some(x => x.g === o)) o = o.parent; return it.find(x => x.g === o) || null; };
  const set = (x, say = true) => { if (x === hot) return; hot = x; host.style.cursor = x ? "pointer" : ""; if (say && x) window.__pnPick?.(x.i, false); };
  host.addEventListener("pointerdown", e => { if (e.target.closest("button,a")) return; const x = hit(e.clientX, e.clientY); if (x) { hot = null; held = 3; set(x, false); window.__pnPick?.(x.i, true); } });
  addEventListener("x:pick", e => { held = 3; set(it[e.detail], false); });
  return dt => {
    const p = reduce ? .5 : progress(pin), W = st.w, H = st.h, t = st.t, pre = clamp(1 - st.r.top / innerHeight, 0, 1);
    /* phones: the ring opens while the section slides in, and stays, so no screen is ever empty */
    const open = ease(portrait ? (pre - .3) / .7 : p / .42), out = portrait ? 0 : ease((p - .8) / .2);
    const size = portrait ? clamp(W * .078, .27, .44) : clamp(Math.min(W, H * 1.5) * .046, .27, .54), rx = (W / 2 - size * 1.5) * (.42 + .52 * open) * (1 + out * .9), ry = 0; const lim = st.slot(foot), hi = H / 2 - size * 1.25 - .12, lo = lim.t + size * 1.15, mid = (hi + lo) / 2, ryy = (hi - lo) / 2 * (.5 + .5 * open) * (1 + out * .9);
    if (mouse.live && held <= 0) set(hit(mouse.cx, mouse.cy)); held -= dt;
    it.forEach(x => {
      let fx, fy; const a = x.i / it.length * Math.PI * 2 + (reduce ? 0 : t * .06) + (1 - open) * 2.6 + p * .7; x.k = damp(x.k, x === hot ? 1 : 0, 9, dt);
      if (portrait) { [fx, fy] = framePoint(-a / Math.PI / 2, W / 2 - size * 1.05, (hi - .62 - lo) / 2); const m = (.3 + .7 * open) * (1 + out * .9); fx *= m; fy = fy * m + mid - .31; }
      else { fx = Math.cos(a) * rx; fy = Math.sin(a) * ryy + mid; }
      x.g.position.set(fx, fy + (reduce ? 0 : Math.sin(t * 1.3 + x.ph) * .06), Math.sin(a * 2) * .3 + x.k);
      x.g.rotation.set(reduce ? .1 : Math.sin(t * .7 + x.ph) * .22 + .1, reduce ? -.3 : Math.sin(t * .6 + x.ph) * .5 + (1 - open) * 4 + x.k * Math.sin(t * 5) * .3, Math.sin(x.ph) * .2);
      x.g.scale.setScalar(size * ease(pre * 1.6) * (1 + x.k * .45));
    });
    head.style.transform = "scale(" + ((.72 + .28 * open) * (1 + out * .06)).toFixed(3) + ")"; head.style.opacity = clamp(open * 2.2, 0, 1).toFixed(2); act(dt);
  };
});

/* ---------- 5. crew: they drop in and pile up, one steps forward, and they really can be put to work ---------- */
new Stage("#st-crew", st => {
  const n = mobile ? 13 : 27, feat = KINDS.map(k => { const h = new Nestling(k); h.root.visible = false; st.scene.add(h.root); return h; }), slot = $("#crewSlot"), area = $("#crewPile"), sh = shadow(); st.scene.add(sh);
  const pile = new Pile(st, area, Array.from({ length: n }, (_, i) => ({ h: new Nestling(KINDS[i % 9]), job: i % 9, r: [.62, .46, .54, .4, .7][i % 5] })), .07); pile.near = mobile; /* phones: drop inside the play area, not over the text */
  const tools = Array.from({ length: mobile ? 8 : 16 }, (_, i) => { const o = group(THINGS[i % 14][1]()); o.visible = false; st.scene.add(o); return { o, d: i * .16, x: rnd(-.45, .45), s: rnd(.2, .34), v: rnd(.8, 1.2) }; });
  let cur = 0, k = 0, work = 99;
  addEventListener("x:crew", e => { cur = e.detail; k = 0; });
  addEventListener("x:grav", e => { pile.g = e.detail ? 20 : 0; if (!pile.g) pile.items.forEach(b => { b.vy = rnd(1, 1.6); b.vx = rnd(-1, 1); b.y += .04; b.h.joy = 1; }); });
  addEventListener("x:work", () => { work = 0; pile.items.forEach(b => { b.beat = rnd(0, .3); }); });
  st.el.parentElement.addEventListener("pointerdown", e => { if (e.target.closest("button,a")) return; const b = pile.pick(st.at(e.clientX, e.clientY)); if (b) { b.h.joy = 1; window.__pnCrew(b.job); } });
  return dt => {
    const s = st.slot(slot), a = st.slot(area), e = st.eye(); work += dt;
    if (mobile ? pile.on || area.getBoundingClientRect().top < innerHeight * .85 : st.r.top < innerHeight * .6) {
      const f = clamp(Math.sqrt(a.w * a.h * .56 / (n * Math.PI * .31)), .55, 1.5) * (mobile ? 1.05 : 1); pile.items.forEach(b => { b.r = b.r0 * f; });
      if (work < 5 && pile.g) pile.items.forEach(b => { b.beat -= dt; if (b.beat < 0 && b.hit) { b.beat = .5 + rnd(0, .25); b.vy = rnd(3.4, 5.2); b.y += .03; b.h.joy = 1; } });
      pile.step(dt);
    }
    tools.forEach(o => { const u = (work - o.d) / 2.3 * o.v; o.o.visible = u > 0 && u < 1; if (!o.o.visible) return; o.o.position.set(a.x + o.x * a.w * (1 + u * .3), a.b + a.h * (.25 + 1.3 * Math.sin(u * Math.PI * .62)), 1.2); o.o.scale.setScalar(o.s * Math.min(1, u * 6) * Math.min(1, (1 - u) * 5) * (mobile ? .8 : 1.2)); o.o.rotation.set(u * 3, u * 7, u * 2); });
    k += dt; const r = Math.min(s.h / 2.25, s.w * .42);
    feat.forEach((h, i) => { h.root.visible = i === cur; if (i !== cur) return; if (k < .1 && !reduce) h.joy = 1; if (work < 4) h.joy = 1; const j = reduce ? 0 : Math.abs(Math.sin(Math.min(k, 1) * Math.PI)) * .25 * Math.exp(-k) + (work < 4 ? Math.abs(Math.sin(work * 7)) * .18 : 0); h.root.position.set(s.x, s.b + r * 1.02 + j * r * 2 + (h.floats && !reduce ? Math.sin(st.t * 1.8) * .08 : 0), .8); h.root.scale.setScalar(r * (reduce ? 1 : pop(k / .7))); h.root.rotation.y = reduce ? 0 : (1 - ease(k / .8)) * -4; h.look(e.x, e.y, s.x, s.y, dt); sh.position.set(s.x, s.b + .03, -.2); sh.scale.setScalar(r * (1 - j)); });
  };
});

/* ---------- 6. process: an egg rolls through four steps and hatches into a brand ---------- */
new Stage("#st-line", st => {
  const pin = $("#linePin"), li = [...document.querySelectorAll("#steps li")], spots = li.map(l => l.querySelector(".egg-spot")), act = cast(st, st.el.parentElement);
  const e3 = egg(), pip = new Nestling("pip"), all = new THREE.Group(), roll = new THREE.Group(), sh = shadow(); roll.add(e3.low, e3.top); all.add(roll, pip.root); st.scene.add(all, sh);
  const burst = Array.from({ length: mobile ? 12 : 22 }, (_, i) => { const m = mesh([heartG, starG, playG][i % 3], ["c", "y", "p", "mint", "w"][i % 5]); st.scene.add(m); return { m, a: i * 2.4, r: rnd(1, 2.4), s: rnd(.08, .17) }; });
  let was = -1, k = 9, boom = 0, big = 1;
  return dt => {
    act(dt); const B = spots.map(x => x.getBoundingClientRect()), flow = B[3].top > B[0].top + 60; let pos;
    if (flow) { const y = innerHeight * .62, c = B.map(b => b.top + b.height / 2); pos = y <= c[0] ? 0 : 3; for (let i = 0; i < 3; i++) if (y > c[i] && y <= c[i + 1]) pos = i + (y - c[i]) / (c[i + 1] - c[i]); }
    else pos = clamp(progress(pin) * 3.6 - .3, 0, 3);
    const f = Math.min(2, Math.floor(pos)), u0 = flow ? clamp((pos - f - .38) / .26, 0, 1) : clamp((pos - f - .22) / .6, 0, 1), u = u0 * u0 * (3 - 2 * u0), a = st.slot(spots[f]), b = st.slot(spots[f + 1]), at = f + u, r = Math.min(a.h / 1.75, a.w / 1.35), t = st.t, e = st.eye();
    const x = a.x + (b.x - a.x) * u + (flow ? Math.sin(u * Math.PI) * -r * .8 : 0), y = a.b + (b.b - a.b) * u, go = Math.sin(u * Math.PI), hop = reduce ? 0 : go * r * (flow ? .2 : .1) + Math.abs(Math.sin(at * 16)) * go * r * .25;
    const now = at > 2.96 ? 3 : at > 1.96 ? 2 : at > .96 ? 1 : 0; if (now !== was) { k = 0; if (now === 3 && was === 2) boom = .001; if (was >= 0) dispatchEvent(new CustomEvent("x:cheer", { detail: "step" + (now + 1) })); was = now; }
    li.forEach((l, i) => l.classList.toggle("on", at > i - .35)); pin.style.setProperty("--p", (at / 3).toFixed(3)); k += dt; big = damp(big, now === 3 ? 1.55 : 1, 5, dt);
    all.position.set(x, y + hop, .35); all.scale.setScalar(r * .98 * (reduce ? 1 : .9 + .1 * pop(Math.min(1, k / .5 + .2))));
    const spin = now === 0 ? -at * 9 : 0, wob = reduce ? 0 : now === 1 ? Math.sin(t * 9) * .1 * (.5 + .5 * Math.sin(t * 1.3)) : 0; roll.visible = now < 3; roll.position.y = .82; roll.rotation.z = now === 0 ? spin * (u > 0 ? 1 : 1) : wob;
    if (now === 0 && u === 0) roll.rotation.z = damp(roll.rotation.z, 0, 9, 1);
    e3.top.position.set(0, now === 0 ? 0 : now === 1 ? .1 + (reduce ? 0 : Math.abs(wob) * .5) : 1.02, 0); e3.top.rotation.z = now === 2 ? .16 : 0; e3.top.scale.setScalar(now === 2 ? .82 : 1);
    pip.root.visible = now > 0; pip.root.position.y = now === 3 ? big * .98 : now === 2 ? .98 : .82; pip.root.scale.setScalar(now === 3 ? big * .95 : now === 2 ? .84 : .74); if (now === 3) pip.joy = Math.max(pip.joy, .35 + .3 * Math.sin(t * 2)); if (now === 3 && !reduce) pip.root.position.y += Math.abs(Math.sin(t * 3.2)) * .24;
    pip.look(e.x, e.y, x, y, dt); e3.low.visible = now < 3; sh.position.set(x, y + .02, .3); sh.scale.setScalar(r * .72 * big);
    if (boom) boom += dt; if (boom > 1.6) boom = 0; burst.forEach(q => { const v = boom / 1.6; q.m.visible = boom > 0; if (!boom) return; const d = ease(v) * q.r; q.m.position.set(x + Math.cos(q.a) * d, y + r + Math.sin(q.a) * d - v * v * 1.1, 1.6); q.m.scale.setScalar(q.s * (1 - v * v)); q.m.rotation.z = q.a + v * 4; });
  };
});

/* ---------- 8. prices: a bigger plan brings a bigger crew ---------- */
new Stage("#st-price", st => {
  const counts = mobile ? [1, 3, 5] : [1, 4, 10], els = [...document.querySelectorAll("#priceCrew i")]; let q = 0;
  const piles = els.map((el, i) => new Pile(st, el, Array.from({ length: counts[i] }, (_, j) => ({ h: new Nestling(KINDS[[6, 0, 1, 2, 3, 4, 5, 7, 8, 6, 0, 1, 2, 3, 4][q++]]), r: (j % 3 ? .46 : .58) * (i === 0 ? 1.25 : 1) * (mobile ? .62 : 1) })), .12));
  piles.forEach(p => { p.near = true; });
  st.el.parentElement.addEventListener("pointerdown", e => { if (!e.target.closest("a,button")) piles.forEach(p => { const b = p.pick(st.at(e.clientX, e.clientY)); if (b) b.h.joy = 1; }); });
  addEventListener("x:tab", () => piles.forEach(p => p.items.forEach(b => { if (b.live) { b.vy = rnd(3, 5); b.y += .04; b.h.joy = 1; } })));
  return dt => { if (els[0].getBoundingClientRect().top < innerHeight * .95) piles.forEach(p => p.step(dt)); };
});

/* ---------- 11. finale: the family lands on its name, up in the clouds ---------- */
new Stage("#st-end", st => {
  const slot = $("#endSlot"), word = new THREE.Group(), L = []; st.scene.add(word); let ready = false, W0 = 1, H0 = 1, k = 0;
  const sky = Array.from({ length: mobile ? 5 : 9 }, (_, i) => { const o = cloud(i + 3); st.scene.add(o); return { o, x: i / (mobile ? 5 : 9), y: [.34, .08, .42, -.12, .2, .46, -.02, .3, .12][i], z: -3 - (i % 4) * 2.2, s: [1.3, .9, 1, 1.5, .8, .7, 1.1, .95, 1.2][i], v: .006 + (i % 3) * .004 }; });
  const pile = new Pile(st, $("#endPile"), Array.from({ length: mobile ? 9 : 16 }, (_, i) => ({ h: new Nestling(KINDS[i % 9]), r: 1 })), .12); pile.near = mobile;
  new FontLoader().load(new URL("../../vendor/three/helvetiker_bold.typeface.json", import.meta.url).href, font => {
    const mats = [mat("y"), mat("c")], put = (ch, i, x) => { const g = new TextGeometry(ch, { font, size: 1, depth: .34, curveSegments: mobile ? 5 : 9, bevelEnabled: true, bevelThickness: .1, bevelSize: .05, bevelSegments: 5 }); g.computeBoundingBox(); const b = g.boundingBox, m = new THREE.Mesh(g, i < 5 ? mats : [mat("w"), mat("v")]); m.position.x = x - b.min.x; word.add(m); L.push({ m, row: +(mobile && i > 4), y: mobile && i < 5 ? 1.14 : 0, l: x, r: x + b.max.x - b.min.x, t: b.max.y }); L.at(-1).m.position.y = L.at(-1).y; return x + b.max.x - b.min.x + .08; };
    let x = 0; const end = [0, 0]; [..."PixelNest"].forEach((ch, i) => { if (mobile && i === 5) x = 0; x = put(ch, i, x); end[+(mobile && i > 4)] = x - .08; });
    W0 = Math.max(...end); if (mobile) L.forEach(l => { const o = (W0 - end[l.row]) / 2; l.l += o; l.r += o; l.m.position.x += o; }); H0 = Math.max(...L.map(l => l.y + l.t)); ready = true; if (reduce) dispatchEvent(new Event("resize")); /* calm mode only draws when asked */
  });
  st.el.parentElement.addEventListener("pointerdown", e => { if (!e.target.closest("a")) { const b = pile.pick(st.at(e.clientX, e.clientY)); if (b) b.h.joy = 1; } });
  return dt => {
    const t = st.t, sc = clamp(st.r.top / innerHeight, -1, 1), mx = mouse.live ? (mouse.cx / innerWidth - .5) * 2 : 0;
    sky.forEach((c, i) => { const far = 1 - c.z / st.cam.position.z, w = st.w * far * 1.35, u = ((c.x + (reduce ? 0 : t * c.v)) % 1 + 1) % 1; c.o.position.set((u - .5) * w + mx * c.z * .05, c.y * st.h * far + sc * c.z * .22, c.z); c.o.scale.setScalar(c.s * (mobile ? .62 : 1.05)); });
    if (!ready || st.r.top > innerHeight * .6) { word.visible = false; return; }
    word.visible = true; k += dt; const s = st.slot(slot), z = Math.min(s.w / W0, s.h / H0), x0 = s.x - W0 * z / 2, y0 = s.b + .1;
    word.position.set(x0, y0, -.15 * z); word.scale.setScalar(z); word.rotation.y = damp(word.rotation.y, mx * .05, 3, dt);
    L.forEach((l, i) => { l.m.scale.y = reduce ? 1 : pop((k - i * .06) / .8); });
    pile.boxes = L.map(l => ({ l: x0 + l.l * z, r: x0 + l.r * z, b: y0 - 2, t: y0 + (l.y + l.t) * z })); const r = clamp(z * .3, mobile ? .27 : .2, .62); pile.items.forEach((b, i) => { b.r = r * (.8 + (i % 4) * .15); });
    if (k > .7 || reduce) pile.step(dt);
  };
});

/* ---------- start-up: build the hero and prepare its materials behind the splash, then begin as the splash lifts ---------- */
setGuide(guide);
const hero = stages.find(s => s.el.id === "st-hero"), nap = ms => new Promise(r => setTimeout(r, ms));
hero.measure(); hero.ready();
await Promise.race([renderer.compileAsync(hero.scene, hero.cam).catch(() => {}), nap(7000)]);
if (!root.classList.contains("ready")) frame(.016); /* first draw uploads everything, still hidden */
if (!root.classList.contains("ready") && $("#splash")) await new Promise(r => document.addEventListener("pn:ready", r, { once: true }));
start();
