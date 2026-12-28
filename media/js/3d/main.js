/* PixelNest 3D: the opening film is built behind the splash and starts as the splash lifts. The other scenes are built
   after it in small steps, behind the splash and then while the visitor reads. */
import { root, stages, $, setGuide, start, prepare, work } from "./engine.js";
import "./film-hero.js";
import { reelReady } from "./gear.js";
import { guide } from "./guide.js";

setGuide(guide);
const hero = stages.find(s => s.el.id === "st-hero"), up = () => root.classList.contains("ready"), step = () => new Promise(requestAnimationFrame);
const rest = Promise.all([import("./scenes.js"), reelReady]);
while (!hero.tick && stages.includes(hero)) { work(up() ? 9 : 14); await step(); }
if (up() || !$("#splash")) hero.t = 6; /* late: the still picture is already showing, so skip the lights-on opening */
/* the sample cards are detailed drawings, slow only the first time a browser paints them: paint each once, unseen, before
   anyone scrolls there. One at a time, and never while the page is moving */
let touched = -1e4; addEventListener("scroll", () => { touched = performance.now(); }, { passive: true });
const nap = ms => new Promise(r => setTimeout(r, ms)), rehearseCards = async () => {
  for (const wk of document.querySelectorAll("#workGrid .wk")) {
    while (performance.now() - touched < 500 || !stages.every(s => s.tick) && wk.getBoundingClientRect().top > innerHeight * 4) await nap(200); /* the scenes come first */
    const th = wk.firstElementChild, w = th.offsetWidth, h = th.offsetHeight; if (!w || wk.getBoundingClientRect().top < innerHeight) return;
    const box = document.createElement("div"), copy = document.createElement("div"); box.className = "work-s"; box.inert = true; box.setAttribute("aria-hidden", "true");
    box.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:201;opacity:.004;pointer-events:none;background:none;overflow:hidden`;
    copy.className = "wk"; copy.style.cssText = "display:block;width:100%"; copy.append(th.cloneNode(true)); box.append(copy); document.body.append(box);
    await nap(420); box.remove(); await nap(120);
  }
};
rehearseCards();
rest.then(prepare).catch(e => console.warn("3D scenes:", e));
const first = () => stages.filter(s => s.film).slice(0, 3).every(s => s.tick);
while (!up() && $("#splash")) { work(30); if (!window.__pn3d && first()) { window.__pn3d = true; document.dispatchEvent(new Event("pn:3d")); } await step(); }
start();
