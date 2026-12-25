# LEO — The Developer's Realm 3.0
## Development Audit & Integration Report

**Date:** December 25, 2026  
**Project Root:** `c:\Users\PapaJAAAANN\Desktop\Portfolio\leo-portfolio\`  
**Developer:** Kart Leonil T. Mendoza (LEO)  
**Scope:** Full architectural, Three.js, GSAP, camera navigation, asset, performance, and factual accuracy audit against the *Master Project: LEO — The Developer's Realm 3.0* specification.  
**Preservation Guarantee:** The custom-built 3D **Hall of Credentials** (`src/environments/hallOfCredentials.js`, `styles/hall.css`) was inspected read-only and remains completely untouched.

---

### Verification Honesty Notice

| Check | Status | Notes |
|---|---|---|
| Vite Production Build (`npm run build`) | **Verified — Passed** | Built cleanly in 1.71s with 0 errors and 0 warnings (`dist/` code-split across 8 lazy-loaded 3D environment chunks). |
| Static Asset & HTTP Integrity Audit (`dist/`) | **Verified — Passed** | 20/20 built assets served `200 OK`; real `47,175`-byte `leo-resume.pdf` verified (`%PDF-`); `0` fake placeholder handles remain. |
| Vite Dev Server Boot (`http://127.0.0.1:5173/`) | **Verified — Passed** | Booted cleanly in 315ms with zero server/HMR errors. |
| Live Interactive Chrome / WebGL QA | **Not Yet Verified** | Automated Chrome DevTools could not connect (`DevToolsActivePort` missing / remote debugging not enabled). Visual lighting, shader metalness, raycast UX, and mobile marker spacing require live browser verification. |

---

## 1. Completed Features (Code Implemented & Build-Verified)

### 1.1 Modular Vite + ES Module Architecture
- `package.json`: Configured with `three@^0.170.0`, `gsap@^3.12.5`, and `vite@^6.0.0` (`dev`, `build`, `preview`).
- `vite.config.js`: Relative `base: './'`, dedicated manual chunks for `three` and `gsap`, and dynamic `import()` code-splitting per 3D environment.
- `index.html`: Semantic entry point with skip-link, heraldic House of LEO SVG sprite, persistent navbar, 3D canvas host, Kingdom HUD, Chamber overlay, preserved `#hall-shell`, Certificate Zoom Lightbox, Project Detail modal, Bato Bato Pic duel modal, and direct-open static-file guardrail.

### 1.2 Verified Personal Data Layer (Zero Fabrication)
All portfolio data aligns strictly with the uploaded `Mendoza_CV_(3).pdf`:
- `src/data/profile.js`: Verified name (`Kart Leonil T. Mendoza`), title (`Web Developer`), phone (`09083494493`), email (`karttena08@gmail.com`), Credly profile (`https://www.credly.com/users/kart-tena`), authentic bio, and real work history (`CPACE PHILIPPINES`, `HREAP`, `HappyTailsPGC`).
- `src/data/projects.js`: 3 verified real projects (`CPACE Philippines Website`, `Personal Website`, `Bato Bato Pic Game`) with zero fake repository links.
- `src/data/skills.js`: 12 verified skills and 6 forged 3D weapon specs with no fabricated proficiency bars.
- `src/data/education.js`: LSPU San Pablo City BSIT (`2023–Present`, expected `2027`), TESDA CSS NC II Passer, Plaridel Integrated National High School (SHS TVL-ICT & JHS), and Nagcarlan Adventist Elementary School.
- `src/data/credentials.js`: All 15 verified certifications ordered to match the CV and accurately classified across `credly`, `tesda`, and `cursa` registries.
- `public/assets/leo-resume.pdf`: Genuine uploaded CV PDF (`47,175` bytes) wired to the Royal Record download and open-in-tab buttons.

### 1.3 Preserved 3D Hall of Credentials (Part 8)
- `src/environments/hallOfCredentials.js` & `styles/hall.css`:
  - Preserves the Lanterns 3D curved stone corridor (`R = 18`, `RIN = 12.2`, `H = 6.2`), curved overhead candle-warm picture lights, drop shadows, bespoke `760×1024` archival plates, portrait/landscape photo compositor, 0.95s staggered focus glide, cursor-following `OPEN CERTIFICATE` pill, 300ms Web Animations API flyer, mount style chips, live local photo uploader, and LIST view.
  - Integrated cleanly with `← Back to Kingdom`, hover gold frame highlight, Blob-backed full-resolution **Certificate Zoom Lightbox** (`1.8×` zoom + Open Original), populated category filter chips, and mutually exclusive WebGL rendering.

### 1.4 Cinematic Intro, 3D Environments, UI Chambers, Nav & Audio
- **Iron Throne Intro (`src/components/loadingScreen.js`, `src/environments/throneRoom.js`):** ~2.4s animated House of LEO crest reveal, camera glide toward a 105+ blade procedural Iron Throne, Skip Intro, Replay Intro, `sessionStorage` skip on repeat visits, and reduced-motion support.
- **6 Lazy-Loaded 3D Chambers & UI Overlays (`src/environments/*.js`, `src/components/panels.js`):**
  1. `royalArchives.js` — The Royal Archives (About Me & Work Experience)
  2. `armory.js` — The Armory (6 interactive 360° rotatable 3D weapons + 12 3D-flip skill cards)
  3. `kingdoms.js` — The Kingdoms (3 sovereign project cards, Project Detail modal, playable Bato Bato Pic Royal Duel)
  4. `royalAcademy.js` — The Royal Academy (rotating celestial armillary astrolabe + Education timeline)
  5. `royalRecord.js` — The Royal Record Chamber (floating medieval scroll + Resume summary + working PDF download)
  6. `ravenChamber.js` — The Raven Chamber (circling 3D ravens + validated 4-field contact form + honest unconfigured-backend `mailto:`/Copy Draft fallback)
- **Persistent Navigation & Optional Web Audio (`src/components/navbar.js`, `src/audio/ambientAudio.js`):**
  - 9 direct links (`Home`, `Kingdom`, `About`, `Skills`, `Projects`, `Credentials`, `Education`, `Resume`, `Contact`) + responsive mobile drawer.
  - Synthesized Web Audio soundscape (wind, hearth bed, low medieval fifth drone, UI chimes), muted by default with volume slider and zero autoplay.

---

## 2. Partially Implemented Features

1. **3D Guided Kingdom Navigation & Camera Choreography (`src/scene/world.js`, `src/environments/kingdom.js`, `src/navigation/destinations.js`):**
   - Raycasting hover/click on the 7 sculpted castles and GSAP flight *into* a castle exist, but:
     - The Kingdom camera is locked to a single vantage (`[0, 13.5, 19.5]`) with limited mouse parallax only — no smooth drag-orbit/pan exploration, no keyboard castle stepping (`←`/`→`/`Enter`), and no hover-preview camera shift.
     - Pressing **`← Back to Kingdom`** drops from a generic overview (`[0, 21.5, 29.0]`) instead of pulling back smoothly from the castle just visited.
     - No visual crossfade transition veil smooths the 1-frame environment swap between outdoor Kingdom fog and interior chambers.
     - On narrow phones (`≤ 480px`), 7 projected floating `.kingdom-marker` badges have no overlap avoidance or dedicated mobile destination dock.
2. **PBR Metallic Environment Reflections (`src/scene/materials.js`, `src/scene/world.js`):**
   - `forgedSteel` (`metalness: 0.93`) and `royalGold` (`metalness: 0.95`) use `MeshStandardMaterial` without a `PMREMGenerator` / `RoomEnvironment` reflection map (`scene.environment`), causing high-metalness surfaces outside direct point-light cones to render darker/flatter than true cinema-grade PBR steel and gold.
3. **GLB / GLTF Model Pipeline (`src/scene/modelLoader.js`):**
   - `GLTFLoader` + `DRACOLoader` is built and ready, but `CUSTOM_MODELS.ironThrone` is empty (`''`), no `.glb` assets exist in `public/models/`, and `kingdom.js` is not yet wired to load optional `kingdom-keep.glb`.
4. **Environment Loading Progress (`src/scene/world.js`):**
   - Displays an indeterminate spinner pill (`#realm-loader-pill`) rather than a percentage/stage progress bar when loading scenes or future `.glb` assets.
5. **Ambient Audio Integration (`src/audio/ambientAudio.js`):**
   - Writes `leo_realm_audio_on` to `sessionStorage` without reading it back, and `playChime('hover')` is defined but not wired to Kingdom landmark hovers.

---

## 3. Missing Features (Against Master Project 3.0 Requirements)

- **Live Browser & Multi-Viewport WebGL QA:** Desktop, tablet, and mobile runtime testing in Chrome with DevTools console inspection.
- **Custom Sculpted `.glb` 3D Assets & KTX2 Textures:** No `.glb` models in `public/models/` yet; `KTX2Loader` is not yet configured.
- **Live Contact Form Backend Service:** `PROFILE.formEndpoint` in `src/data/profile.js` is not yet connected to Formspree, Web3Forms, or a custom backend.
- **Real Social & Project Repository URLs:** GitHub, LinkedIn, Facebook profile links and per-project GitHub repo links await real URLs.
- **Real Scanned Certificate Images:** All 15 certificates currently render generated archival plates (`image: ''`); no actual certificate photo scans are placed in `public/assets/images/certs/` yet.
- **Desktop Dynamic Shadow Maps:** `renderer.shadowMap` is currently off across all 3D scenes.

---

## 4. Broken or Defective Functionality Found

1. **GPU Texture Memory Leak on Scene Transitions (`src/scene/materials.js`, lines 52–57 & 169–184):**
   - `getStoneTexture()` clones `sharedStoneTex` on every `createPaletteMaterials()` call, creating a new GPU texture per scene load. `disposeGroup()` disposes geometries and materials, but **never disposes `material.map`**, leaking one cloned stone `CanvasTexture` on every chamber switch.
2. **Stale Documentation Files:**
   - `public/assets/images/certs/README.txt` references deleted `leo-portfolio/js/script.js` and old certificate numbering (`cert-01` Certiport / `cert-02` TESDA, reversed from `src/data/credentials.js`).
   - `public/models/README.txt` states `iron-throne.glb` auto-replaces the throne and references `kingdom-keep.glb` in `kingdom.js`, neither of which occurs without manual `CUSTOM_MODELS` configuration and `kingdom.js` wiring.
3. **Browser Back Button History Defect (`src/main.js`, lines 121–124):**
   - `navigateTo()` calls `window.history.replaceState(...)` instead of `pushState(...)`, so navigating across destinations never records history entries. Pressing the browser Back button exits the app rather than stepping back through visited chambers.
4. **Dead `ScrollTrigger` Import (`src/components/panels.js`, lines 9–15):**
   - `ScrollTrigger` is imported, registered, and maintains an empty `activeTriggers = []` array without creating any triggers — shipping ~30 kB of dead code in `dist/assets/gsap-*.js`.

---

## 5. Performance Issues

1. **Eager Startup Boot of Hall of Credentials (`src/main.js`, line 198):**
   - `createHallOfCredentials()` initializes synchronously on initial page load before the user ever visits **Credentials**, creating a second `WebGLRenderer`, 54 framed meshes, and synchronously drawing + JPEG-encoding 15 `760×1024` canvases during the Iron Throne opening (contrary to Part 14's per-environment lazy loading requirement).
2. **Per-Frame Garbage Collection Allocations (`src/environments/kingdom.js`, line 246):**
   - `lm.beacon.scale.lerp(new THREE.Vector3(...), 0.14)` allocates 7 new `THREE.Vector3` objects every animation frame (~420 allocations/second at 60 FPS).
3. **Draw-Call & Fragment-Shader Overhead in Procedural Scenes:**
   - `src/environments/kingdom.js`: Creates **28 separate `MeshStandardMaterial` instances** for mountain peaks (should share 2) and places **9 active lights** simultaneously (expensive on mobile GPUs).
   - `src/environments/throneRoom.js`: ~75–85 swords × 5 meshes ≈ **~400 draw calls** with unique per-sword tang `BoxGeometry` allocations (candidate for `InstancedMesh` / shared geometry).
   - `src/environments/royalArchives.js`: 9 bookcases × 5 shelves × 9 books ≈ **~405 separate book meshes & geometries** (candidate for `InstancedMesh`).
4. **~4.5 MB of Unreferenced Legacy Images Copied to `dist/assets/`:**
   - Duplicate `leo-portfolio/assets/images/` and `leo-portfolio/public/assets/images/` contain 11 unused v1/v2 JPG/SVG files (`hero-leo-lion-*.jpg`, `hero-targaryen-dragon.jpg`, `leo-about.jpg`, `leo-avatar.jpg`, `project-*.jpg`, `cert-*.svg`, `icons/*.svg`) copied verbatim into `dist/` on every Vite build.

---

## 6. Required & Optional Assets

| Asset | Current Status | Notes / Location |
|---|---|---|
| Authentic CV PDF (`leo-resume.pdf`) | **Present (`47,175` bytes)** | `public/assets/leo-resume.pdf` — verified valid PDF |
| Project Showcase SVGs (3) | **Present** | `public/assets/images/kingdom-*.svg` |
| Iron Throne 3D Model (`iron-throne.glb`) | **Optional / Missing** | `public/models/iron-throne.glb` (< 5 MB Draco-compressed) |
| Kingdom Keep 3D Model (`kingdom-keep.glb`) | **Optional / Missing** | `public/models/kingdom-keep.glb` (< 5 MB Draco-compressed) |
| Real Certificate Scans (15) | **Optional / Missing** | `public/assets/images/certs/cert-01.jpg` … `cert-15.jpg` |
| Contact Backend Endpoint | **Needed for Live Form** | Set `PROFILE.formEndpoint` in `src/data/profile.js` |
| Real Social & Repo URLs | **Needed for Live Links** | Set in `src/data/profile.js` & `src/data/projects.js` |

---

## 7. Recommended Next Implementation Phase

### Phase A — 3D Kingdom Navigation, Cinematic Camera Choreography, PBR Reflection Upgrade & Startup/GPU Optimization

**Priority Rationale:** The 3D Kingdom Overworld is the primary bridge connecting the Iron Throne Room and all 7 portfolio destinations (including the preserved Hall of Credentials). Upgrading camera navigation, PBR metallic reflections, lazy Hall startup, and GPU memory cleanup delivers the biggest immediate visual and responsiveness jump across the entire application.

### Planned Scope & Files to Modify (Pending Approval)

1. **3D Kingdom Camera Choreography, Orbit-Pan, Crossfade Veil & PBR Lighting:**
   - `src/scene/world.js` — Add lightweight procedural `RoomEnvironment` (`PMREMGenerator`) for realistic forged steel & gold reflections; add smooth drag-pan/orbit around the Kingdom; animate **`← Back to Kingdom`** pulling smoothly out from the exact castle just visited; add a clean cinematic fade veil during environment swaps; add progress percentage reporting; wire castle hover chime.
   - `src/environments/kingdom.js` — Add glowing selection ring & highlighted road path for hovered castles; eliminate per-frame `Vector3` allocations; share mountain materials; optimize mobile light count; support optional `kingdom-keep.glb`.
   - `src/navigation/destinations.js` — Add return-pullout camera coordinates and `1`–`7` keyboard indices.
2. **True Lazy Initialization of Hall of Credentials (Zero Visual Changes) & Proper Browser History:**
   - `src/main.js` — Dynamically `import('./environments/hallOfCredentials.js')` only on first visit to **Credentials**; switch to `history.pushState` so browser Back/Forward works cleanly; add Kingdom keyboard stepping (`←`/`→`/`Enter`).
3. **Memory Leak Fix, Bundle Trim, Mobile Kingdom Dock & Clean Docs/Assets:**
   - `src/scene/materials.js` — Properly dispose cloned per-scene textures in `disposeGroup()` while protecting cached glow sprites.
   - `src/components/panels.js` — Remove unused `ScrollTrigger` import (~30 kB savings).
   - `index.html`, `styles/interface.css`, `styles/responsive.css` — Add transition veil, determinate loading bar, and mobile Kingdom destination dock to prevent floating badge overlap on phones.
   - `public/assets/images/certs/README.txt`, `public/models/README.txt`, and unused v1/v2 images in `public/assets/images/` — Update instructions to match 3.0 and remove unused ~4.5 MB bloat from `dist/`.
4. **Live Browser Verification:**
   - Test all screens, camera flights, Hall transitions, zoom lightbox, modals, mobile viewports, and DevTools console cleanly once Chrome remote debugging is active or via manual walkthrough.
