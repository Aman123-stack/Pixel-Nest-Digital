/* Shop builder: the visitor's own business name on a 3D shop, a phone and a website. */
import * as THREE from "three";
import { Stage, C, G, group, mesh, box, rod, dot, heartG, $, mouse, clamp, damp, ease, reduce } from "./engine.js";
import { PATHS, THINGS } from "./objects.js";
import { Nestling } from "./cast.js";

const pad2d = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, x: c.getContext("2d"), t }; };
const panel = (w, h, p) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: p.t, toneMapped: false, transparent: true }));
const FONT = 'Bricolage,"Noto Sans",sans-serif';
const fitText = (x, s, w, size, min = 12) => { do x.font = "700 " + size + "px " + FONT; while (x.measureText(s).width > w && (size -= 2) > min); return size; };
const rr = (x, a, b, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.fill(); };
const glyph = (x, icon, a, b, s, f) => { x.save(); x.translate(a, b); x.scale(s / 24, s / 24); x.fillStyle = f; x.fill(new Path2D(PATHS[icon]), "evenodd"); x.restore(); };
const TRADES = {
  Cafe: { c: "g", l: "mint", line: "Fresh coffee, made your way.", cta: "Order now", make: () => { const cup = mesh(new THREE.CylinderGeometry(.52, .38, .8, 32), "w"), h = mesh(G.ring, "w", .56, .02); h.scale.set(.25, .27, .4); const tea = rod(.45, .03, "c", 0, .39); const pl = rod(.8, .07, "lilac", 0, -.42); return group(cup, h, tea, pl); } },
  Restaurant: { c: "c", l: "w", line: "Come hungry. Leave happy.", cta: "Book a table", make: () => { const d = mesh(new THREE.SphereGeometry(.72, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), "lilac", 0, -.28); return group(d, dot(.12, "c", 0, .5), rod(.9, .08, "w", 0, -.32)); } },
  Salon: { c: "v", l: "lilac", line: "Walk in. Glow out.", cta: "Book a slot", make: () => { const o = []; [-1, 1].forEach(s => { const r = mesh(G.ring, "c", s * .27, -.5); r.scale.setScalar(.2); const b = mesh(box(.15, 1.15, .1, .05), "w", s * -.1, .22); b.rotation.z = s * .3; o.push(r, b); }); return group(...o, dot(.09, "k", 0, -.06, .08)); } },
  Gym: { c: "g", l: "k", line: "Stronger starts here.", cta: "Try a free class", make: () => { const b = rod(.09, 1.7, "w"), o = [b]; [[.5, .42], [.68, .32]].forEach(([y, r]) => [-1, 1].forEach(s => o.push(rod(r, .16, r > .4 ? "c" : "lilac", 0, y * s)))); const g = group(...o); g.rotation.z = Math.PI / 2 - .3; return group(g); } },
  Clinic: { c: "mint", l: "w", line: "Care you can count on.", cta: "Book a visit", make: () => group(mesh(box(1.25, .44, .34, .12), "c"), mesh(box(.44, 1.25, .34, .12), "c")) },
  Shop: { c: "v", l: "mint", line: "Good things, close to home.", cta: "Shop now", make: () => THINGS[6][1]() }
};
const back = x => x >= 1 ? 1 : x <= 0 ? 0 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
new Stage("#st-build", function* (st) {
  let crew; const slot = $("#buildSlot"), world = new THREE.Group(), parts = []; st.scene.add(world);
  yield; const own = c => new THREE.MeshStandardMaterial({ color: C[c], roughness: .4 }), mMain = own("g"), mLight = own("mint");
  yield; const add = (o, at, x = 0, y = 0, z = 0, from = 1.4) => { const g = new THREE.Group(); g.add(o); g.position.set(x, y, z); world.add(g); parts.push({ g, at, y, from }); return g; };
  /* ground, shop, awning, door */
  yield; const disc = (r, r2, d, m, y) => mesh(new THREE.CylinderGeometry(r, r2, d, 72), m, 0, y);
  yield; add(group(disc(3.35, 3.3, .3, "g", -.15), disc(3.1, 2.5, .6, "k", -.6), ...[[-2.5, -.9], [2.55, -.8], [-2.2, -1.7]].map(([x, z], i) => { const b = mesh(G.dot, "mint", x, .3, z); b.scale.set(.38, .5 + i * .12, .38); return b; })), 0, 0, 0, 0, -1);
  yield; add(mesh(box(3, 1.95, 1.7, .16), "w", 0, .97), .22, 0, 0, -.35, .4);
  yield; add(mesh(box(3.25, .22, 1.95, .1), mMain, 0, 0), .5, 0, 2.02, -.35);
  yield; add(group(...Array.from({ length: 7 }, (_, i) => { const b = mesh(box(.45, .1, .75, .05), i % 2 ? "w" : mMain, (i - 3) * .44, 0, .3); return b; })), .68, 0, 1.32, .5).children[0].rotation.x = .5;
  yield; add(group(mesh(box(.72, 1.1, .1, .1), mMain, 0, .55), dot(.05, "w", .24, .55, .08)), .84, .82, 0, .52);
  yield; add(group(mesh(box(1.35, .72, .1, .1), "k", 0, .72), mesh(box(1.2, .57, .06, .06), mLight, 0, .72, .04), mesh(box(1.5, .1, .2, .04), mMain, 0, .3, .05)), .92, -.55, 0, .5);
  yield; const sg = pad2d(1024, 230), sign = add(group(mesh(box(3.1, .74, .16, .14), "k"), panel(2.96, .665, sg)), 1.1, 0, 2.42, .6, 2.2); sign.children[0].children[1].position.z = .09;
  yield; const topG = add(new THREE.Group(), 1.35, 0, 3.32, -.1, 2.2);
  yield; addEventListener("x:shop", e => { if (e.detail) crew?.forEach(c => { c.h.joy = 1; }); });
  /* phone and website */
  yield; const ph = pad2d(360, 720), wb = pad2d(640, 440);
  yield; const phone = add(group(mesh(box(1.14, 2.16, .14, .13), "k"), panel(1.02, 2.04, ph)), 1.6, -2.1, 1.2, 1.45, 2.4); phone.children[0].children[1].position.z = .08;
  yield; const web = add(group(mesh(box(2.1, 1.48, .13, .1), "k"), panel(1.98, 1.361, wb)), 1.8, 2.0, .92, 1.5, 2.4); web.children[0].children[1].position.z = .075;
  yield; phone.rotation.y = .28; web.rotation.y = -.28;
  yield; crew = [["puff", -1.05, 2.13, -.3, .46], ["nova", 1.1, 2.13, -.3, .44], ["shutter", 0, 0, 1.75, .46]].map(([j, x, y, z, r], i) => { const h = new Nestling(j); world.add(h.root); return { h, x, y: y + r * .98, z, r, i }; });
  /* Stax sits on the website and swings his feet; Loop leans in and presses its button */
  yield; const sit = new Nestling("stax", { rig: true }), tap = new Nestling("loop", { rig: true }); sit.sit = true; web.add(sit.root); web.add(tap.root); sit.root.scale.setScalar(.38); sit.root.position.set(.35, .74 + .2, 0); tap.root.scale.setScalar(.42); tap.root.rotation.y = -.9; let press = 0;
  yield; const hearts = Array.from({ length: 5 }, (_, i) => { const m = mesh(heartG, "c"); world.add(m); return { m, i }; });

  let kind = "", k = 0, name = "";
  yield; const paint = () => {
    const { name: nm, type } = window.__pnShop, K = TRADES[type]; name = nm;
    const main = C[K.c], light = C[K.l === "k" ? "lilac" : K.l], onMain = K.c === "mint" ? C.k : "#fff";
    if (kind !== type) { kind = type; mMain.color.set(main); mLight.color.set(light); topG.children[0].clear(); const o = K.make(); o.scale.setScalar(.82); topG.children[0].add(o); }
    let x = sg.x; x.clearRect(0, 0, 1024, 230); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; fitText(x, nm, 960, 150, 34); x.fillText(nm, 512, 122); sg.t.needsUpdate = true;
    /* phone: a tidy profile and feed */
    x = ph.x; rr(x, 0, 0, 360, 720, 40, "#fff"); x.textBaseline = "alphabetic"; x.textAlign = "center";
    rr(x, 130, 46, 100, 100, 50, main); x.fillStyle = onMain; x.font = "700 56px " + FONT; x.fillText([...nm][0].toUpperCase(), 180, 116);
    x.fillStyle = C.k; fitText(x, nm, 310, 36, 15); x.fillText(nm, 180, 194); x.fillStyle = "#6b6785"; x.font = "500 21px " + FONT; x.fillText(type, 180, 224);
    rr(x, 24, 246, 312, 50, 14, main); x.fillStyle = onMain; x.font = "700 24px " + FONT; x.fillText("Follow", 180, 279);
    const pal = [main, light, C.k, C.c, C.lilac, C.v], ic = ["heart", "play", "star", "cam", "bag", "chat", "play", "pin", "heart"];
    for (let i = 0; i < 9; i++) { const a = 12 + i % 3 * 114, b = 316 + (i / 3 | 0) * 132, f = pal[(i * 2 + (i / 3 | 0)) % 6]; rr(x, a, b, 108, 126, 12, f); glyph(x, ic[i], a + 31, b + 40, 46, f === C.k || f === C.v || f === C.c || f === C.g ? "#fff" : C.k); }
    ph.t.needsUpdate = true;
    /* website */
    x = wb.x; rr(x, 0, 0, 640, 440, 26, "#fff"); x.textAlign = "left"; x.fillStyle = C.k; fitText(x, nm, 340, 32, 14); x.fillText(nm, 28, 50);
    rr(x, 500, 20, 114, 42, 21, C.k); x.fillStyle = "#fff"; x.font = "700 19px " + FONT; x.fillText("Contact", 520, 48);
    rr(x, 20, 80, 600, 226, 22, main); x.fillStyle = onMain; let s = fitText(x, K.line, 520, 46, 20); x.fillText(K.line, 50, 164); rr(x, 50, 206, 210, 60, 30, K.c === "mint" ? C.k : "#fff"); x.fillStyle = K.c === "mint" ? "#fff" : C.k; x.textAlign = "center"; fitText(x, K.cta, 180, 25); x.fillText(K.cta, 155, 245);
    [light, C.lilac, C.k].forEach((f, i) => { rr(x, 20 + i * 204, 322, 192, 100, 16, f); glyph(x, ["star", "pin", "bag"][i], 92 + i * 204, 348, 48, f === C.k ? "#fff" : C.k); });
    wb.t.needsUpdate = true;
  };
  yield; paint(); document.fonts?.load("700 40px Bricolage").then(paint);
  yield; addEventListener("x:shop", e => { paint(); if (e.detail) k = 0; });
  yield;
  return dt => {
    const s = st.slot(slot), e = st.eye(), t = st.t, go = st.r.top < innerHeight * .62; if (go || reduce) k += dt; if (reduce) k = 9;
    const z = Math.min(s.w / 7.5, s.h / 5.6); world.scale.setScalar(z); world.position.set(s.x, s.y - 1.62 * z, 0);
    const dx = mouse.live ? clamp((e.x - s.x) / Math.max(2, st.w / 2), -1, 1) : Math.sin(t * .5) * .55;
    world.rotation.y = damp(world.rotation.y, reduce ? 0 : dx * .42, 3, dt); world.rotation.x = .16;
    for (const p of parts) { const u = clamp((k - p.at) / .62, 0, 1), b = back(u); p.g.visible = u > 0; p.g.scale.setScalar(Math.max(.001, .3 + .7 * b)); p.g.position.y = p.y + (1 - b) * p.from; }
    if (k > 2.4 && !reduce) { phone.position.y += Math.sin(t * 1.4) * .05; web.position.y += Math.sin(t * 1.2 + 1) * .05; topG.rotation.y = t * .7; }
    crew.forEach(c => { const a = k - 1.3 - c.i * .22, u = clamp(a / .5, 0, 1), hop = reduce ? 0 : Math.abs(Math.sin(a * 4.2 + c.i)) * .32 * clamp(2.6 - a, 0, 1); c.h.root.visible = a > 0; c.h.root.position.set(c.x, c.y + (1 - ease(u)) * 3 + hop, c.z); c.h.root.scale.setScalar(c.r); c.h.look(e.x, e.y, s.x + c.x * z, s.y, dt); });
    { const q = reduce ? 0 : Math.max(0, Math.sin(t * 2.6)); if (q > .97 && press < .97) tap.joy = .4; press = q; tap.root.position.set(1.28 - q * .16, -.33, .5 + q * .02); tap.pose = [.5 + q * .5, 1.5, .2, .4]; tap.look(-3, -.4, 0, 0, dt); sit.look(e.x, e.y, s.x + 2 * z, s.y, dt); sit.pose = [.4, .3, .4, .3]; }
    hearts.forEach(h => { const u = (t * .32 + h.i / 5) % 1; h.m.visible = k > 2.5 && !reduce; h.m.position.set(-2.1 + Math.sin(u * 7 + h.i * 2) * .22, 2.35 + u * 1.9, 1.5); h.m.scale.setScalar(.15 * Math.sin(Math.PI * u) + .001); h.m.rotation.z = Math.sin(u * 9 + h.i) * .3; });
  };
});
