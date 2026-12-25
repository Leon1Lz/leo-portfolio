# Custom 3D GLB / GLTF Models (Optional Upgrades)

The Developer's Realm 3.0 includes `GLTFLoader` + `DRACOLoader` support in
`src/scene/modelLoader.js`.

By default, every 3D environment renders with bespoke procedural Three.js PBR
architecture (paired with `RoomEnvironment` IBL reflections) so the portfolio runs
out of the box with zero missing files or 404 console errors.

## How to Enable Custom High-Poly GLB Models
1. Place optimized `.glb` (optionally Draco-compressed, under 5 MB) files in this folder:
   - `public/models/iron-throne.glb`   -> Replaces the procedural Iron Throne in `src/environments/throneRoom.js`
   - `public/models/kingdom-keep.glb`  -> Replaces the central Sovereign Citadel in `src/environments/kingdom.js`
2. Open `src/scene/modelLoader.js` and set the path in `CUSTOM_MODELS`:
   ```js
   export const CUSTOM_MODELS = {
     ironThrone: './models/iron-throne.glb',
     kingdomKeep: './models/kingdom-keep.glb'
   };
   ```
