# Gunzfight Arena — 36 Model Build Guide

All equipment is **fictional arcade gear**, not replicas of real-world weapons. Keep the silhouettes imaginative, non-functional and clearly game-like. The descriptions below are visual-art direction for 3D assets, not real-world construction plans.

## Primary — 12 models

| # | Name | 3D model direction |
|---:|---|---|
| 1 | Striker | Balanced compact blaster; squared body, bright side panels, short rounded muzzle |
| 2 | Ranger | Long precision blaster; slim upper profile, oversized fictional sight and two-tone shell |
| 3 | Cyclone | Rapid-fire blaster; three colorful circular front ports and a chunky rear housing |
| 4 | Bulwark | Heavy defensive blaster; broad armored shell, large side plates and reinforced-looking toy casing |
| 5 | Vandal | Angular all-rounder; offset top rail, bold color blocks and asymmetric side vents |
| 6 | Tempest | Fast lightweight blaster; narrow body, triple decorative barrel tubes and curved grip shell |
| 7 | Longshot | Extra-long precision blaster; extended top housing, large scope-like cosmetic and long bright barrel shroud |
| 8 | Riptide | Smooth curved blaster; wave-shaped side panels, teal accents and rounded front |
| 9 | Atlas | Heavy support blaster; wide rectangular body, large side drums and reinforced casing |
| 10 | Comet | Sleek mid-range blaster; tapered nose, star decals and glowing color insert |
| 11 | Pioneer | Rugged explorer-style blaster; squared stock-like rear shell, utility panels and orange accents |
| 12 | Quake | Chunky lobber; oversized rounded chamber, chunky muzzle and visible colorful canister details |

## Secondary — 12 models

| # | Name | 3D model direction |
|---:|---|---|
| 1 | Sidekick | Small, simple backup blaster; rounded grip and bright contrasting panels |
| 2 | Magnum | Large, weighty hand blaster; broad top shell, oversized muzzle ring and metallic finish |
| 3 | Burst | Compact three-port blaster; three circular front details and a squared slide-like top shell |
| 4 | Quickdraw | Very small lightweight blaster; slim profile, bright accent strip and short rounded front |
| 5 | Pacer | Fast little blaster; compact body, twin decorative front tubes and sporty colors |
| 6 | Anchor | Heavy hand blaster; thick casing, broad grip and a large circular side detail |
| 7 | Dart | Narrow precision side blaster; pointed cosmetic nose, slim top sight and clean silhouette |
| 8 | Rook | Boxy dependable side blaster; squared body, layered side plates and checker accents |
| 9 | Spark | Bright energy-themed arcade blaster; translucent-looking yellow panels and lightning decals |
| 10 | Mistral | Lightweight curved blaster; swept-back shell, pale blue accents and smooth surfaces |
| 11 | Pebble | Rounded mini-lobber; bulbous front, soft edges and playful pebble-like casing |
| 12 | Nova | Premium compact blaster; circular side details, clean white shell and vivid accent core |

## Utility — 12 models

| # | Name | 3D model direction |
|---:|---|---|
| 1 | Shockwave | Large ring-shaped pulse launcher; concentric circular front and bold warning-color panels |
| 2 | Smoke Pod | Pod launcher with a large removable-looking capsule and grey patterned shell |
| 3 | Flash Orb | Bright orb projector; spherical front lens and high-contrast yellow-white casing |
| 4 | Bounce Mine | Round bouncing gadget; rubberized outer ring, colorful center and small visual bumpers |
| 5 | Goo Glob | Bulbous launcher; translucent green glob chamber and dripping slime-shaped decorations |
| 6 | Foam Wall | Wide foam-canister launcher; oversized rectangular tank and soft foam-themed accents |
| 7 | Suction Orb | Circular suction gadget; spiral front pattern, rubber ring and blue casing |
| 8 | Decoy Pop | Compact decoy projector; split-color shell, small display panel and bright indicator |
| 9 | Spring Pad | Chunky spring gadget; visible stylized coil motif, circular base and orange accents |
| 10 | Paint Mist | Wide paint-cloud pod; multi-color capsule, rounded nozzle and paint-splash decals |
| 11 | Pulse Disc | Disc-shaped launcher; flat circular silhouette, layered rim and luminous center |
| 12 | Chill Puff | Frosty puff launcher; soft rounded shell, icy blue panels and snowflake decals |

## Shared asset requirements

- Export each model as **GLB** with applied transforms and sensible origins.
- Put the hand-held grip point at the origin so the game can attach it to the first-person hand rig.
- Aim the front of each model down its local **-Z axis** to match the current Three.js camera-facing setup.
- Keep each model low-poly enough for smooth browser performance; use baked textures where practical.
- Make separate optional cosmetic pieces (charms, decals, color panels) rather than one huge mesh.
- Suggested texture maps: base color, normal and roughness. Avoid unnecessarily large textures.
- Use consistent scale within each category and test every model in the first-person view.
