# PixelNest Digital website

Plain HTML, CSS and JavaScript with a small Express server (`npm start`). No build step.

- `index.html`: all page content, section by section
- `media/css/site.css`: design system and layout; `samples.css`: drawings inside the sample projects
- `media/js/site.js`: prices, projects, form, shop builder and controls (works without 3D)
- `media/js/3d/`:
  - `main.js`: starts the opening film first, then loads everything else
  - `engine.js` (shared renderer, main loop, physics), `cast.js` (the characters), `gear.js` (camera, lenses, lights, laptop), `director.js` (scroll-driven scenes: camera moves, lights, actors)
  - `film-hero.js`, `film-studio.js`, `film-cut.js`, `film-web.js`, `film-crew.js`, `film-duo.js`, `film-end.js`: one file per cinematic scene
  - `scenes.js` (the lighter sections), `shop.js` (type your name), `objects.js`, `guide.js` (corner helper)
- `media/img/camera.webp`: the opening picture shown while the 3D loads. `reel-frames.webp`: frames from the cafe Reel, used inside the scenes

Visitors who switch motion off get still scenes. Without WebGL the page shows a plain layout with every word and price.
- `media/vendor/three`: Three.js 0.170, stored locally (MIT). `media/fonts`: Bricolage Grotesque and Figtree (OFL)

Prices live in `SOC`, `WEB`, `CARE`, `COMBO` and `ADD` at the top of `site.js`.
Personal links: `/?for=Business%20Name&type=cafe` (cafe, restaurant, salon, gym, clinic, shop).
After changing a CSS or JS file, raise its `?v=` number in `index.html`.
