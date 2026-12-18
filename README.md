<div align="center">

# Lenka's Dine: Interactive 3D Beach Restaurant Table Booking

[![GitHub Repo](https://img.shields.io/badge/GitHub-Lenka--s__Dine-181717?style=flat&logo=github&logoColor=white)](https://github.com/pabitralenka07/Lenka-s_Dine)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=flat&logo=javascript&logoColor=black)](package.json)
[![Three.js](https://img.shields.io/badge/Three.js-0.174.0-000000?style=flat&logo=threedotjs&logoColor=white)](package.json)
[![Vite](https://img.shields.io/badge/Vite-6.4.6-646CFF?style=flat&logo=vite&logoColor=white)](package.json)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](index.html)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)](src/styles/main.css)

**A browser-based walkable 3D beachfront restaurant built with Three.js, Vite, and vanilla JavaScript where guests explore seven dining zones, switch lighting moods, and book individual seats.**

<!-- TODO: add hosted Live Demo URL when deployed (e.g., Vercel, Netlify, or GitHub Pages) -->

[Architecture](#-system-architecture) •
[Technology Stack](#-technology-stack) •
[Quick Start](#-quick-start-local-development) •
[QA & Build](#-testing--quality-assurance) •
[Deployment](#-deployment)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Quick Start (Local Development)](#-quick-start-local-development)
- [Testing & Quality Assurance](#-testing--quality-assurance)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)
- [Author](#-author)
- [Acknowledgments](#-acknowledgments)

---

## 🚀 Overview

Lenka's Dine turns restaurant table reservation into a first-person 3D spatial experience running directly in the browser with zero UI framework overhead.

- **Walk & Explore Freely:** Navigate from the commercial beach strip through the sliding entrance doors into the dining hall, ocean terrace, and sand-side cabanas without forced camera tours.
- **Inspect Exact Seat Views:** Click any chair, table, or bar stool to sit at eye level (`1.18 m`–`1.25 m`) and preview the real sightline before booking.
- **Compare Moods in Real Time:** Switch between **Day**, **Sunset**, and **Night** presets with dynamic sky shaders, directional shadow maps, and ocean reflections.
- **Reserve & Export Instantly:** Complete a perforated two-column booking ticket with party-size capacity validation, `localStorage` persistence, and `.ics` calendar export.

---

## ✨ Key Features

### 1. Walkable 3D Beachfront World
- **Multi-Zone Architecture:** Models a `36 m × 20 m × 4.5 m` dining hall, stone-clad entrance with `LENKA'S DINE` timber signage, carved diamond jali screens, plunge pool with central stone bridge and rock waterfall, Sunset Deck festoon lights, and draped Beach Cabanas (`src/scene/building.js`).
- **Instanced Coastal Strip:** Renders 14 hotel towers with procedural lit-window facades, 4 cafés with striped awnings, street lamps, palm trees, and beach loungers/umbrellas using `InstancedMesh` to keep draw calls low (`src/scene/street.js`).
- **Collision-Aware Navigation:** Supports `WASD`/arrow movement (`4.2 m/s` walk, `7.5 m/s` with `Shift`), pointer-drag look, click-floor-to-walk raycasting, and scroll-in entrance transitions (`deltaY > 15` at `z > 13.5`) with circle-vs-AABB collision (`r = 0.42 m`) in `src/controls/walk.js`.

### 2. Lighting Moods & Custom Shaders
- **Three Lighting Presets:** Switches sky zenith/horizon gradients, sun/moon position, hemisphere fill, exponential fog (`FogExp2`), and interior point lights across `day`, `sunset`, and `night` (`src/scene/lighting.js`).
- **Texel-Snapped Shadows:** Uses a `2048×2048` `PCFSoftShadowMap` directional light whose target tracks the camera and snaps to `0.25 m` increments to prevent shadow shimmering.
- **Animated Water Shaders:** Uses custom GLSL shaders for ocean wave displacement with shore foam and sun reflection bands, plus a plunge pool surface with animated ripples and clamped sky tint (`src/scene/building.js`).

### 3. Interactive Seating & Booking Flow
- **Seven Priced Zones:** Covers `28` bookable positions (`23` dining tables and `5` bar stools) across Beach Cabana (`₹19,500`), Sunset Deck (`₹9,750`), Ocean Terrace (`₹6,500`), Window Tables (`₹5,850`), Dining Room (`₹3,900`), Banquette Lounge (`₹3,250`), and Bar Counter (`₹1,950`) (`src/scene/furniture.js`).
- **Floor Plan & Presets:** Provides an overhead floor-plan camera with orbit drag, projected 3D zone pills, color-coded table availability rings, and 6 `PHOTO_VIEWS` presets (`src/ui/booking.js`).
- **Reservation Validation & Export:** Enforces table capacity (`Seats N only` / `Unavailable`) and double-booking checks, persists reservations in `localStorage` (`lenkas_dine_bookings_v1`), downloads `.ics` calendar invites, captures PNG canvas snapshots, and synthesizes optional ambient surf audio via Web Audio API.

### 4. Automation & Visual Inspection Hooks
- **Global Test API:** Exposes `window.app` methods (`setPreset(mood)`, `skip()`, `view(pos, target)`, `seat(tableId)`, `plan()`) in `src/main.js` for scripted camera and state checks.
- **Geometry Validation Script:** Verifies every dining table in `TABLE_SPECS` has zero overlapping place settings and zero overhanging items (`scripts/check-place-settings.mjs`).

---

## 🏗️ System Architecture

```text
+-------------------------------------------------------------------+
|                        Browser UI (index.html)                    |
|  Top HUD · Slot Popover · Floor Plan Sidebar · Tooltip · Ticket   |
+-------------------+-------------------------------+---------------+
                    | DOM Events & Raycasting       |
                    v                               v
+-----------------------------------+   +---------------------------+
|      Booking & State Controller   |   |    First-Person Walk      |
|         (src/ui/booking.js)       |   |  (src/controls/walk.js)   |
|  - Capacity & conflict checks     |   |  - WASD / Drag / Click    |
|  - localStorage persistence       |   |  - Cubic camera transitions|
|  - .ics calendar & PNG export     |   |  - AABB collision solver  |
+-------------------+---------------+---+-------------+-------------+
                    |                                 |
                    v                                 v
+-------------------------------------------------------------------+
|               Three.js Scene & Render Loop (src/main.js)          |
|  layout.js · street.js · building.js · interior.js · furniture.js |
|  lighting.js (GLSL Sky/Sea/Pool Shaders + 2048px Soft Shadows)    |
+-------------------------------------------------------------------+
```

---

## 💻 Technology Stack

| Layer | Technologies | Responsibility |
|---|---|---|
| **3D Rendering** | Three.js `0.174.0` | WebGL scene graph, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, GLSL shaders, raycasting |
| **Frontend UI** | HTML5, CSS3, Vanilla JS (ES Modules) | Glassmorphic HUD, floor-plan markers, reservation ticket modal, Web Audio surf synth |
| **Typography** | Google Fonts (`Cormorant Garamond`, `Inter`) | Editorial serif headings and sans-serif HUD controls |
| **Build & Dev Server** | Vite `6.4.6` | Fast HMR dev server, `manualChunks` vendor splitting, static `dist/` bundling |
| **QA Tooling** | Node.js ESM (`scripts/check-place-settings.mjs`) | Mathematical overlap and overhang validation for table place settings |

---

## 📂 Project Directory Structure

```text
Lenka-s_Dine/
├── index.html                      # Application shell, HUD overlays, and reservation ticket modal
├── package.json                    # Project metadata, scripts, and dependencies
├── package-lock.json               # Locked dependency tree
├── vite.config.js                  # Relative base ('./') and Three.js vendor chunk configuration
├── LICENSE                         # MIT License
├── screenshots/                    # Reference sunset screenshots (sunset-01.png to sunset-11.png)
├── scripts/
│   └── check-place-settings.mjs    # Validates place-setting spacing across all 23 dining tables
└── src/
    ├── main.js                     # Renderer setup, scene bootstrap, animation loop, window.app hooks
    ├── controls/
    │   └── walk.js                 # Walking, mouse-look, scroll-in transition, and collision logic
    ├── scene/
    │   ├── layout.js               # World coordinates, ground planes, road, and COLLIDERS array
    │   ├── street.js               # Hotel towers, cafés, instanced palms, street lamps, beach loungers
    │   ├── building.js             # Restaurant structure, jali screens, pool bridge, waterfall, water shaders
    │   ├── interior.js             # Bar counter, arched bottle niches, banquette lounge, artworks, olive trees
    │   ├── furniture.js            # ZONES, TABLE_SPECS, place-setting layout generator, floor rings
    │   └── lighting.js             # Day/Sunset/Night presets, sky dome shader, camera-snapped sun shadows
    ├── styles/
    │   └── main.css                # HUD, floor plan, tooltip, and responsive ticket card styles
    └── ui/
        └── booking.js              # Seat selection, capacity/conflict checks, localStorage, .ics & PNG export
```

<!-- TODO: add actual captured screenshots of Lenka's Dine (Day, Sunset, Night, Floor Plan) if replacing the sunset-01..11 reference images -->

---

## ⚡ Quick Start (Local Development)

### Prerequisites

- **Node.js** `>= 18` (verified with `v20.18.0`)
- **npm** `>= 9` (verified with `10.8.2`)
- A modern WebGL-capable browser (Chrome, Edge, Safari, or Firefox)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/pabitralenka07/Lenka-s_Dine.git   # Clone repository
cd Lenka-s_Dine                                               # Enter project directory
npm install                                                   # Install three and vite
```

### 2. Run the Development Server

```bash
npm run dev                                                   # Start Vite HMR server
```

- **App URL:** `http://localhost:5173` (or next available port printed by Vite)

### 3. Build & Preview Production Bundle

```bash
npm run build                                                 # Bundle into dist/
npm run preview                                               # Serve dist/ over local HTTP
```

> **Note:** ES modules require serving over HTTP (`npm run dev` or `npm run preview`). Opening `dist/index.html` directly via `file://` will be blocked by browser CORS policies.

---

## 🧪 Testing & Quality Assurance

Run the place-settings geometry validator and production build:

```bash
npm run check:settings   # Checks 23 dining tables for overlapping or overhanging items
npm run build            # Verifies production bundling via Vite
```

Latest verified run output:
- `npm run check:settings` passed across all `23` dining tables.
- `npm run build` transformed `14` modules into `dist/` (`dist/index.html`, CSS, app JS, and `three` vendor chunk) with zero warnings.

<!-- TODO: add headless browser screenshot test script (e.g., puppeteer-core) if automated visual regression checks are added -->

---

## ☁️ Deployment

`vite.config.js` configures `base: './'` and splits `three` into a separate chunk, producing a self-contained static bundle in `dist/` when you run `npm run build`. Any static host (Vercel, Netlify, Cloudflare Pages, or GitHub Pages) can serve the `dist/` directory directly.

<!-- TODO: add hosting platform configuration (e.g., vercel.json / GitHub Pages workflow) and live URL -->

---

## 🤝 Contributing

1. Fork the repository on GitHub.
2. Create a feature branch (`git checkout -b feat/your-feature`).
3. Commit your changes with clear messages (`git commit -m "Add your feature"`).
4. Run `npm run check:settings && npm run build` to ensure geometry checks and bundling pass.
5. Push your branch (`git push origin feat/your-feature`) and open a Pull Request.

---

## 📄 License

Lenka's Dine is open-source software licensed under the [MIT License](LICENSE).

---

<div align="center">

### 👤 Author

**Pabitra Lenka**

[![GitHub](https://img.shields.io/badge/GitHub-pabitralenka07-181717?style=flat&logo=github)](https://github.com/pabitralenka07)

<!-- TODO: add LinkedIn / portfolio / email badges -->

⭐ If you find this project useful, please give it a star!

</div>

---

## 🙏 Acknowledgments

- **[Three.js](https://threejs.org/)** — WebGL rendering engine, PBR materials, shadow mapping, and custom shader support.
- **[Vite](https://vite.dev/)** — Development server and Rollup-powered production bundler.
- **[Google Fonts](https://fonts.google.com/)** — `Cormorant Garamond` and `Inter` typefaces loaded in `index.html`.
