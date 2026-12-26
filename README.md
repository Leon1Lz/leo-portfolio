# LEO — The Developer's Realm 3.0

**Live Portfolio (Netlify):** [https://leo-developer-realm.netlify.app/](https://leo-developer-realm.netlify.app/)
**Mirror (GitHub Pages):** [https://leon1lz.github.io/leo-portfolio/](https://leon1lz.github.io/leo-portfolio/)

Interactive 3D medieval fantasy developer portfolio for **Kart Leonil T. Mendoza (LEO)** — Web Developer & UI/UX Designer.

## Highlights
- **The Iron Throne Room:** Instanced 3D forged-sword throne, sculpted Gothic arch backplate, hanging banners, flickering volumetric braziers, and GSAP cinematic opening.
- **Guided 3D Kingdom Overworld:** Orbit, pan, zoom, and keyboard-explore (`←`/`→`, `Enter`, `1–7`) across 7 interactive destinations with smooth camera transitions and a compact mobile dock.
- **The Armory Forge:** 6 interactive 3D rotatable weapon artifacts representing verified technologies (`HTML`, `CSS`, `JavaScript`, `Python`, `C#`, `Systems & Cloud`).
- **The Hall of Credentials:** Curved 3D exhibition corridor displaying 17 verified certifications across Certiport, TESDA, Cisco, IBM SkillsBuild, and Cursa with live Credly badge seals and verification links.
- **The Royal Archives, Kingdoms, Academy, Record & Raven Chamber:** Complete bio, live projects ([cpaceph.com](https://cpaceph.com)), academic timeline, downloadable PDF resume, and direct email contact form.

## Tech Stack
- **HTML5 / CSS3 / Vanilla ES Modules**
- **Three.js** (PMREM PBR lighting, `InstancedMesh`, procedural textures, desktop `PCFSoftShadowMap`, lazy-loaded chambers)
- **GSAP** (cinematic camera & UI transitions)
- **Vite** (code-split production builds)

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## Deployment (Vercel)
This project includes a ready-to-use `vercel.json` configuration:
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
