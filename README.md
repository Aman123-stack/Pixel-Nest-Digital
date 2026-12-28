# PixelNest Digital website

Plain HTML, CSS and JavaScript with a small Express server (`npm start`). No build step.

- `index.html`: all page content, section by section
- `media/css/site.css`: design system and layout; `samples.css`: drawings inside the sample projects
- `media/js/site.js`: prices, projects, form, shop builder and controls (works without 3D)
- `media/js/3d/`: `engine.js` (shared renderer, physics), `cast.js` (the Nestlings), `objects.js`, `shop.js`, `guide.js`, `scenes.js` (one block per section)
- `media/vendor/three`: Three.js 0.170, stored locally (MIT). `media/fonts`: Bricolage Grotesque and Figtree (OFL)

Prices live in `SOC`, `WEB`, `CARE`, `COMBO` and `ADD` at the top of `site.js`.
Personal links: `/?for=Business%20Name&type=cafe` (cafe, restaurant, salon, gym, clinic, shop).
After changing a CSS or JS file, raise its `?v=` number in `index.html`.
