/* The guide: one Nestling follows the visitor down the page. It is drawn by the shared renderer, then copied
   to a small fixed 2D canvas, so the page never needs a second WebGL context. */
import * as THREE from "three";
import { $, renderer, litScene, FOV, reduce, mobile, mouse, dpr, vh } from "./engine.js";
import { Nestling } from "./cast.js";

export const guide = (() => {
  const cv = $("#guide canvas"); if (!cv) return () => {};
  const x = cv.getContext("2d"), scene = litScene(), h = new Nestling("beads"), P = 112; scene.add(h.root);
  const cam = new THREE.PerspectiveCamera(FOV, 1, .5, 50); cam.position.set(0, .1, 5.5); let n = 0, acc = 0, t = 0, hop = 9; addEventListener("x:guide", () => { hop = 0; h.joy = 1; });
  return (dt, busy) => {
    acc += dt; t += dt; if (!reduce && (n++ % (mobile ? 4 : 2) || busy && n % 8)) return; /* copying the picture is slow, so do it less while the page moves */ const d = acc; acc = 0; hop += d;
    const r = cv.getBoundingClientRect(); if (!r.width || r.top > innerHeight) return;
    const px = Math.round(P * dpr); if (cv.width !== px) cv.width = cv.height = px;
    const j = reduce ? 0 : Math.abs(Math.sin(Math.min(hop, 1) * Math.PI * 2)) * .4 * Math.max(0, 1 - hop); h.root.position.y = -.12 + j + (reduce ? 0 : Math.sin(t * 2) * .03); h.root.rotation.y = hop < .6 && !reduce ? (1 - hop / .6) * Math.PI * 2 : 0;
    h.look((mouse.live ? mouse.cx - r.left - 55 : -300) / 90, (mouse.live ? r.top + 55 - mouse.cy : 150) / 90, 0, 0, d);
    const D = P * 2; /* drawn at double size, so shrinking it smooths the edges */ renderer.setViewport(0, vh - D, D, D); renderer.setScissor(0, vh - D, D, D); renderer.setScissorTest(true); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam);
    x.clearRect(0, 0, px, px); x.imageSmoothingQuality = "high"; const w = D * renderer.getPixelRatio(); x.drawImage(renderer.domElement, 0, 0, w, w, 0, 0, px, px);
  };
})();
