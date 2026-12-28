/* PixelNest page scenes. Each Stage draws into its own section and lines up with real page elements ("slots"). */
import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { Stage, Pile, $, C, mat, mesh, group, box, heartG, playG, starG, mouse, mobile, reduce, clamp, damp, rnd, ease, pop, progress, framePoint, prop_ } from "./engine.js";
import { Nestling, KINDS, nest, egg, cloud, shadow } from "./cast.js";
import { THINGS } from "./objects.js";
import { GEAR, phone, flexFrame, card, glow, art, rr, FONT, K } from "./gear.js";
import "./film-studio.js";
import "./film-cut.js";
import "./film-web.js";
import "./shop.js";
import "./film-crew.js";
import "./film-duo.js";
import "./film-end.js";
import { guide } from "./guide.js";

/* equipment scaled to the same size as a character, and the things characters hold up */
const fitted = k => { const o = GEAR[k](), b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), g = new THREE.Group(), z = k === "light" ? .62 : 2.1 / Math.max(s.x, s.y, s.z); if (k === "light") c.set(0, 0, 0); o.position.addScaledVector(c, -1); g.add(o); g.scale.setScalar(z); return group(g); };
const board = (w, h, draw) => { const g = group(mesh(box(w + .1, h + .1, .08, .05), "#17171b"), card(w, h, .04, glow(art(512, 512 * h / w | 0, draw)))); g.children[1].position.z = .045; return g; }, put = (g, x, y, z, s, ry = 0) => { g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; return g; };
const HOLD = {
  phone: () => put(phone(), .15, -.1, 1.0, .42, -.2),
  site: () => put(board(1.7, 1.1, (x, w, h) => { x.fillStyle = "#fff6ea"; x.fillRect(0, 0, w, h); rr(x, 18, 16, w - 36, 44, 12, "#17171b"); rr(x, 18, 80, 250, 34, 8, "#17171b"); rr(x, 18, 126, 190, 34, 8, "#17171b"); rr(x, 18, 184, 130, 46, 20, "#ff7a1f"); rr(x, 300, 80, 194, 150, 16, "#8fd0ff"); rr(x, 18, 252, w - 36, 60, 14, "#cdbfff"); }), 0, -.35, 1.05, .8),
  plan: () => put(board(1.2, 1.4, (x, w, h) => { x.fillStyle = "#fff6ea"; x.fillRect(0, 0, w, h); x.fillStyle = "#17171b"; x.font = "800 74px " + FONT; x.fillText("Your plan", 40, 100); for (let i = 0; i < 4; i++) { rr(x, 40, 150 + i * 104, 62, 62, 16, "#1c9b63"); x.strokeStyle = "#fff"; x.lineWidth = 11; x.lineCap = "round"; x.beginPath(); x.moveTo(56, 182 + i * 104); x.lineTo(67, 194 + i * 104); x.lineTo(87, 168 + i * 104); x.stroke(); rr(x, 128, 168 + i * 104, [320, 250, 300, 210][i], 26, 10, "#c9bfcf"); } }), .1, -.35, 1.0, .72, -.1),
  chat: () => group(put(phone(), .42, -.5, .75, .34, -.3), ...[["#1c9b63", -.62, .62, .95], ["#fffaf2", .72, 1.18, .8]].map(([c, x, y, s]) => put(group(mesh(box(.8, .5, .2, .12), c), ...[-.2, 0, .2].map(k => mesh(new THREE.SphereGeometry(.055, 12, 10), c === "#fffaf2" ? "#17171b" : "#fff", k, 0, .11))), x, y, .3, s * .8))),
  tag: () => put(group(mesh(box(1.3, .72, .1, .1), "#ff7a1f"), (() => { const c = card(1.2, .62, .06, glow(art(480, 248, (x) => { rr(x, 0, 0, 480, 248, 26, "#ff7a1f"); x.fillStyle = "#17171b"; x.font = "800 118px " + FONT; x.fillText("20% off", 26, 166); }))); c.position.z = .056; return c; })()), 0, -.35, .85, .85, 0)
};
/* ---------- actors: any element with data-who or data-thing gets a character or object fitted to it ---------- */
const cast = function* (st, host) {
  const all = []; for (const [i, el] of [...host.querySelectorAll("[data-who],[data-thing],[data-gear]")].entries()) {
    yield;
    const who = el.dataset.who, h = who ? new Nestling(who, { rig: true }) : null, o = h ? h.root : el.dataset.gear ? fitted(el.dataset.gear) : group(THINGS[+el.dataset.thing][1]()); if (el.dataset.hold) { const g = HOLD[el.dataset.hold](); h.body.add(g); h.pose = [.5, 1.4, .5, 1.4]; }
    st.scene.add(o); o.visible = false; let sh = null; if (h && !h.floats && !("float" in el.dataset)) { sh = shadow(); sh.visible = false; st.scene.add(sh); }
    all.push({ el, h, o, sh, float: h ? h.floats || "float" in el.dataset : !("still" in el.dataset), born: -1, hop: 9, near: 0, ph: i * 1.7, depth: +(el.dataset.depth || 0), flip: el.dataset.flip ? -1 : 1, i, x: 0, y: 0, turn: +(el.dataset.turn || 0), still: "still" in el.dataset });
  }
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
      else if (a.turn) a.o.rotation.set(.08, a.turn + (reduce ? 0 : Math.sin(t * .5 + a.ph) * .1) + mx * .12, 0);
      else a.o.rotation.set(reduce ? .12 : Math.sin(t * .8 + a.ph) * .2 + .1 - my * .2, reduce ? -.35 * a.flip : Math.sin(t * .6 + a.ph) * .45 - .2 * a.flip + mx * .35 + (a.hop < .8 ? (1 - a.hop / .8) * 6.28 : 0), Math.sin(t * .5 + a.ph) * .12);
      if (a.sh) { a.sh.visible = true; a.sh.position.set(a.x, a.y - r * 1.0, -r * .8); a.sh.scale.setScalar(r * g * (1 - j * .7)); a.sh.material.opacity = 1 - j; }
    }
  };
};
["#st-why", "#st-faq", "#st-work", "#st-contact"].forEach(id => new Stage(id, function* (st) { return yield* cast(st, st.el.parentElement); }));

/* ---------- 3. pick: service objects circle the headline and open out with the scroll ---------- */
new Stage("#st-pick", function* (st) {
  yield; const pin = $("#pickPin"), foot = $(".pick-b"), head = $("#pickHead"), host = st.el.parentElement, ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), portrait = innerWidth < innerHeight * .8;
  yield; const it = []; for (const [i, [name, f]] of THINGS.entries()) { yield; const g = group(f()); st.scene.add(g); it.push({ g, name, i, k: 0, ph: i * 1.9 }); } const act = yield* cast(st, host); let hot = null, held = 0;
  yield; const hit = (cx, cy) => { v2.set((cx - st.r.left) / st.r.width * 2 - 1, -((cy - st.r.top) / st.r.height) * 2 + 1); ray.setFromCamera(v2, st.cam); let o = (ray.intersectObjects(it.map(x => x.g), true)[0] || {}).object; while (o && !it.some(x => x.g === o)) o = o.parent; return it.find(x => x.g === o) || null; };
  yield; const set = (x, say = true) => { if (x === hot) return; hot = x; host.style.cursor = x ? "pointer" : ""; if (say && x) window.__pnPick?.(x.i, false); };
  yield; host.addEventListener("pointerdown", e => { if (e.target.closest("button,a")) return; const x = hit(e.clientX, e.clientY); if (x) { hot = null; held = 3; set(x, false); window.__pnPick?.(x.i, true); } });
  yield; addEventListener("x:pick", e => { held = 3; set(it[e.detail], false); });
  yield;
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

/* ---------- 6. process: an egg rolls through four steps and hatches into a brand ---------- */
new Stage("#st-line", function* (st) {
  yield; const pin = $("#linePin"), li = [...document.querySelectorAll("#steps li")], spots = li.map(l => l.querySelector(".egg-spot")), act = yield* cast(st, st.el.parentElement);
  yield; const e3 = egg(), pip = new Nestling("pip"), all = new THREE.Group(), roll = new THREE.Group(), sh = shadow(); roll.add(e3.low, e3.top); all.add(roll, pip.root); st.scene.add(all, sh);
  yield; const burst = Array.from({ length: mobile ? 12 : 22 }, (_, i) => { const m = mesh([heartG, starG, playG][i % 3], ["c", "y", "p", "mint", "w"][i % 5]); st.scene.add(m); return { m, a: i * 2.4, r: rnd(1, 2.4), s: rnd(.08, .17) }; });
  yield; const pusher = new Nestling("stax", { rig: true }), psh = shadow(); st.scene.add(pusher.root, psh); let px0 = 0, gone = 0;
  let was = -1, k = 9, boom = 0, big = 1;
  yield;
  return dt => {
    act(dt); const W_ = st.w, B = spots.map(x => x.getBoundingClientRect()), flow = B[3].top > B[0].top + 60; let pos;
    if (flow) { const y = innerHeight * .62, c = B.map(b => b.top + b.height / 2); pos = y <= c[0] ? 0 : 3; for (let i = 0; i < 3; i++) if (y > c[i] && y <= c[i + 1]) pos = i + (y - c[i]) / (c[i + 1] - c[i]); }
    else pos = clamp(progress(pin) * 3.6 - .3, 0, 3);
    const f = Math.min(2, Math.floor(pos)), u0 = flow ? clamp((pos - f - .38) / .26, 0, 1) : clamp((pos - f - .22) / .6, 0, 1), u = u0 * u0 * (3 - 2 * u0), a = st.slot(spots[f]), b = st.slot(spots[f + 1]), at = f + u, r = Math.min(a.h / 1.75, a.w / 1.35), t = st.t, e = st.eye();
    const x = a.x + (b.x - a.x) * u + (flow ? Math.sin(u * Math.PI) * -r * .8 : 0), y = a.b + (b.b - a.b) * u, go = Math.sin(u * Math.PI), hop = reduce ? 0 : go * r * (flow ? .2 : .1) + Math.abs(Math.sin(at * 16)) * go * r * .25;
    const now = at > 2.96 ? 3 : at > 1.96 ? 2 : at > .96 ? 1 : 0; if (now !== was) { k = 0; if (now === 3 && was === 2) boom = .001; if (was >= 0) dispatchEvent(new CustomEvent("x:cheer", { detail: "step" + (now + 1) })); was = now; }
    li.forEach((l, i) => l.classList.toggle("on", at > i - .35)); prop_(pin, "--p", (at / 3).toFixed(3)); k += dt; big = damp(big, now === 3 ? 1.35 : 1, 5, dt);
    all.position.set(x, y + hop, .35); all.scale.setScalar(r * .98 * (reduce ? 1 : .9 + .1 * pop(Math.min(1, k / .5 + .2))));
    const spin = now === 0 ? -at * 9 : 0, wob = reduce ? 0 : now === 1 ? Math.sin(t * 9) * .1 * (.5 + .5 * Math.sin(t * 1.3)) : 0; roll.visible = now < 3; roll.position.y = .82; roll.rotation.z = now === 0 ? spin * (u > 0 ? 1 : 1) : wob;
    if (now === 0 && u === 0) roll.rotation.z = damp(roll.rotation.z, 0, 9, 1);
    e3.top.position.set(0, now === 0 ? 0 : now === 1 ? .1 + (reduce ? 0 : Math.abs(wob) * .5) : 1.02, 0); e3.top.rotation.z = now === 2 ? .16 : 0; e3.top.scale.setScalar(now === 2 ? .82 : 1);
    pip.root.visible = now > 0; pip.root.position.y = now === 3 ? big * .98 : now === 2 ? .98 : .82; pip.root.scale.setScalar(now === 3 ? big * .95 : now === 2 ? .84 : .74); if (now === 3) pip.joy = Math.max(pip.joy, .35 + .3 * Math.sin(t * 2)); if (now === 3 && !reduce) pip.root.position.y += Math.abs(Math.sin(t * 3.2)) * .24;
    pip.look(e.x, e.y, x, y, dt); e3.low.visible = now < 3; sh.position.set(x, y + .02, .3); sh.scale.setScalar(r * .72 * big);
    /* Stax walks behind and pushes, then steps back to admire it */
    { const ps = r * .72, away = now === 3 ? 1 : 0; gone = damp(gone, away, 4, dt); const nx = x - (flow ? -1 : 1) * (r * (1.08 + gone * 1.5)), mv = Math.abs(nx - px0) / ps; px0 = nx; pusher.walk(reduce ? 0 : mv, dt); const lean = go * .22; pusher.root.visible = psh.visible = !flow || W_ > 7; pusher.root.position.set(nx, y + ps * 1.0, .5); pusher.root.scale.setScalar(ps); pusher.root.rotation.set(0, 1.15 * (1 - gone), -lean); pusher.pose = gone > .5 ? null : [.4, 1.5, .4, 1.5]; pusher.look(gone > .5 ? e.x : 6, gone > .5 ? e.y : 0, gone > .5 ? nx : 0, gone > .5 ? y : 0, dt); psh.position.set(nx, y + .02, .3); psh.scale.setScalar(ps * .8); }
    if (boom) boom += dt; if (boom > 1.6) boom = 0; burst.forEach(q => { const v = boom / 1.6; q.m.visible = boom > 0; if (!boom) return; const d = ease(v) * q.r; q.m.position.set(x + Math.cos(q.a) * d, y + r + Math.sin(q.a) * d - v * v * 1.1, 1.6); q.m.scale.setScalar(q.s * (1 - v * v)); q.m.rotation.z = q.a + v * 4; });
  };
});

/* ---------- 8. prices: a bigger plan brings a bigger crew ---------- */
new Stage("#st-price", function* (st) {
  yield; const counts = mobile ? [1, 3, 5] : [1, 4, 10], els = [...document.querySelectorAll("#priceCrew i")]; let q = 0;
  yield; const piles = els.map((el, i) => new Pile(st, el, Array.from({ length: counts[i] }, (_, j) => ({ h: new Nestling(KINDS[[6, 0, 1, 2, 3, 4, 5, 7, 8, 6, 0, 1, 2, 3, 4][q++]]), r: (j % 3 ? .46 : .58) * (i === 0 ? 1.25 : 1) * (mobile ? .62 : 1) })), .12));
  yield; piles.forEach(p => { p.near = true; });
  yield; st.el.parentElement.addEventListener("pointerdown", e => { if (!e.target.closest("a,button")) piles.forEach(p => { const b = p.pick(st.at(e.clientX, e.clientY)); if (b) b.h.joy = 1; }); });
  yield; addEventListener("x:tab", () => piles.forEach(p => p.items.forEach(b => { if (b.live) { b.vy = rnd(3, 5); b.y += .04; b.h.joy = 1; } })));
  yield; const act = yield* cast(st, st.el.parentElement);
  yield;
  return dt => { act(dt); if (els[0].getBoundingClientRect().top < innerHeight * .95) piles.forEach(p => p.step(dt)); };
});
