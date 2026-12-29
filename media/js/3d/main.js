/* PixelNest 3D: the opening film is built behind the splash and starts as the splash lifts. The other scenes are built
   after it in small steps, behind the splash and then while the visitor reads. */
import { root, stages, $, setGuide, start, prepare, work } from "./engine.js";
import "./film-hero.js";
import { reelReady } from "./gear.js";
import { guide } from "./guide.js";

setGuide(guide);
const hero = stages.find(s => s.el.id === "st-hero"), up = () => root.classList.contains("ready"), beatAt = { t: performance.now() };
/* wait for the next screen picture. A covered or background window gets only one a second or none, so then go on without it */
{ const f = t => { beatAt.t = performance.now(); requestAnimationFrame(f); }; requestAnimationFrame(f); }
const relay = new MessageChannel(), waiting = []; relay.port1.onmessage = () => waiting.shift()?.();
const step = () => performance.now() - beatAt.t > 120 ? new Promise(r => { waiting.push(r); relay.port2.postMessage(0); }) : new Promise(r => { requestAnimationFrame(r); setTimeout(r, 90); });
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
const built = () => stages.length > 2 && stages.every(s => s.tick);
while (!up() && $("#splash")) { work(30); if (hero.tick) window.__pnHero = true; if (!window.__pn3d && built()) { window.__pn3d = true; document.dispatchEvent(new Event("pn:3d")); } await step(); }
start();
/* still covered or in the background: finish the remaining scenes now, so they are there when the visitor looks */
while (!built() && root.classList.contains("has3d")) { if (performance.now() - beatAt.t > 120) { work(30); await step(); } else await nap(150); }
