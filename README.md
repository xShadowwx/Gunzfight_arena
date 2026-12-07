# Gunzfight Arena

A browser-based Three.js arcade arena.

## Project layout

- `index.html` — page markup and script/style entry points.
- `css/style.css` — interface and HUD styling.
- `js/game.js` — Three.js scene, player movement, projectiles, multiplayer, and game loop.
- `js/weapons.js` — the 36 fictional arcade gear definitions and category selection data.
- `models/` — 36 GLB arcade gear models.

## Run

Open the GitHub Pages site. The app loads Three.js 0.160.0 and GLTFLoader as ES modules. The import map in `index.html` maps the bare `three` import used by GLTFLoader.

## Model naming

Model files use two-digit prefixes (for example, `01_striker.glb`). The loader pads the gear index to two digits so all 36 models resolve correctly.

## Controls

WASD move · Mouse look · Hold left click to fire · 1/2/3 change gear class · Q or mouse wheel cycles gear · Space jump · Ctrl slide · Esc unlock pointer.
