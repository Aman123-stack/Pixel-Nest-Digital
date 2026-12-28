/* PixelNest 3D: the opening film is built behind the splash and starts as the splash lifts. Everything further down is loaded after that. */
import { frame, root, renderer, stages, $, setGuide, start, prepare } from "./engine.js";
import "./film-hero.js";
import { guide } from "./guide.js";

setGuide(guide);
const hero = stages.find(s => s.el.id === "st-hero"), nap = ms => new Promise(r => setTimeout(r, ms));
hero.measure(); hero.ready();
await Promise.race([renderer.compileAsync(hero.scene, hero.cam).catch(() => {}), nap(7000)]);
if (!root.classList.contains("ready")) frame(.016); /* first draw uploads everything, still hidden */
if (root.classList.contains("ready")) hero.t = 6; /* late: the still picture is already showing, so skip the lights-on opening */
else if ($("#splash")) await new Promise(r => document.addEventListener("pn:ready", r, { once: true }));
start();
await nap(300); await import("./scenes.js"); prepare();
