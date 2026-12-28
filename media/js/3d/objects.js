/* Small 3D objects for the services, drawn from simple shapes. Each entry: [name, builder]. */
import * as THREE from "three";
import { G, group, mesh, box, rod, dot, playG, heartG, starG, arrowG } from "./engine.js";

/* flat icons, reused on the shop builder's phone and website */
export const PATHS = {
  heart: "M12 20C5 15 3 12 3 8.7A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.7C21 12 19 15 12 20z", play: "M8 5.2v13.6a1 1 0 0 0 1.6.8l10-6.8a1 1 0 0 0 0-1.6l-10-6.8A1 1 0 0 0 8 5.2z",
  chat: "M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z", bars: "M4 13h4v7H4zM10 9h4v11h-4zM16 4h4v16h-4z",
  star: "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z", cursor: "M6 3l13 10.5-6 .7 3 6.2-2.7 1.2-3-6.2L6 19z",
  cam: "M8.5 5h7l1.6 2.5H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.500a2 2 0 0 1 2-2h2.900zM12 9.300a4.300 4.300 0 1 0 0 8.600 4.300 4.300 0 0 0 0-8.600z",
  bag: "M7 8V7a5 5 0 0 1 10 0v1h3l1 13H3L4 8zm2 0h6V7a3 3 0 0 0-6 0z", pin: "M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"
};
export const THINGS = [
  ["Reels editing", () => { const c = rod(.85, .34, "g"); c.rotation.x = Math.PI / 2; const p = mesh(playG, "w", .06, 0, .24); p.scale.setScalar(.52); return group(c, p); }],
  ["Business websites", () => group(mesh(box(1.9, 1.35, .18, .12), "w"), mesh(box(1.9, .3, .22, .1), "v", 0, .53), mesh(box(1.5, .34, .1, .05), "g", 0, .1, .1), mesh(box(.65, .3, .1, .05), "lilac", -.42, -.38, .1), mesh(box(.65, .3, .1, .05), "lilac", .42, -.38, .1))],
  ["Likes and followers", () => mesh(heartG, "c")],
  ["Comments and message replies", () => { const t = mesh(G.cone, "v", -.45, -.66); t.scale.set(.24, .55, .24); t.rotation.z = 2.7; return group(mesh(box(1.8, 1.2, .5, .25), "v"), t, ...[-.42, 0, .42].map(x => dot(.13, "w", x, 0, .27))); }],
  ["Monthly growth reports", () => group(mesh(box(1.8, .16, .7, .06), "k", 0, -.75), ...[.5, .95, 1.5].map((h, i) => mesh(box(.42, h, .42, .1), ["lilac", "v", "g"][i], (i - 1) * .55, h / 2 - .67)))],
  ["Photo and video shoots", () => { const a = rod(.46, .3, "w", 0, -.05, .4), b = rod(.33, .34, "k", 0, -.05, .43); a.rotation.x = b.rotation.x = Math.PI / 2; return group(mesh(box(1.8, 1.2, .6, .2), "g"), mesh(box(.7, .3, .5, .1), "k", 0, .68), a, b, dot(.09, "c", .68, .38, .3)); }],
  ["Online stores", () => { const h = mesh(G.arch, "k", 0, .55); h.scale.set(.4, .5, .7); return group(mesh(box(1.4, 1.3, .7, .14), "lilac"), h, ...[-.22, .22].map(x => dot(.09, "k", x, .15, .36))); }],
  ["Google Maps setup", () => { const c = mesh(G.cone, "c", 0, -.55); c.scale.set(.52, 1.15, .52); c.rotation.x = Math.PI; return group(dot(.66, "c", 0, .3), c, dot(.27, "w", 0, .34, .48)); }],
  ["Post and carousel design", () => { const a = mesh(box(1.15, 1.15, .14, .14), "v", .28, .22, -.2), b = mesh(box(1.15, 1.15, .14, .14), "mint", 0, 0, 0), h = mesh(heartG, "w", 0, 0, .12); h.scale.setScalar(.3); a.rotation.z = -.16; return group(a, b, h); }],
  ["Landing pages", () => mesh(arrowG, "lilac")],
  ["Page and profile setup", () => { const l = mesh(box(.95, 1.8, .16, .15), "k"), s = mesh(box(.82, 1.6, .06, .08), "g", 0, 0, .08); return group(l, s, dot(.17, "w", 0, .4, .1), mesh(box(.5, .1, .05, .03), "w", 0, .05, .12), mesh(box(.6, .4, .05, .04), "mint", 0, -.4, .12)); }],
  ["Ads and promotions", () => { const c = mesh(G.cone, "v", .2, 0); c.scale.set(.68, 1.3, .68); c.rotation.z = Math.PI / 2; const h = rod(.14, .6, "k", -.05, -.5); h.rotation.z = .25; return group(c, h, dot(.24, "w", -.45, 0)); }],
  ["Content calendar", () => group(mesh(box(1.5, 1.4, .26, .15), "w"), mesh(box(1.5, .42, .3, .12), "c", 0, .5), ...[0, 1, 2, 3, 4, 5].map(i => mesh(box(.28, .24, .08, .04), i === 4 ? "g" : "lilac", (i % 3 - 1) * .42, i < 3 ? .04 : -.36, .14)))],
  ["Five-star branding", () => mesh(starG, "mint")]
];
