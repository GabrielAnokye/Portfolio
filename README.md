# Agentic Neural Constellation

An immersive 3D portfolio built with React Three Fiber, featuring interactive star-cluster constellations, cinematic camera transitions, procedural audio, and live GitHub data — all rendered in the browser with zero backend dependencies.

![Stack](https://img.shields.io/badge/React_18-61DAFB?style=flat&logo=react&logoColor=black)
![Stack](https://img.shields.io/badge/Three.js-000?style=flat&logo=three.js)
![Stack](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Stack](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Stack](https://img.shields.io/badge/Framer_Motion-0055FF?style=flat&logo=framer&logoColor=white)
![Stack](https://img.shields.io/badge/GSAP-88CE02?style=flat&logo=greensock&logoColor=black)

---

## Concept

Each area of expertise is represented as a **constellation** — a glowing cluster of interconnected nodes floating in a particle-filled cosmos. Users orbit the scene, hover to reveal detail labels, click to drill into projects, and search via a natural-language command bar.

### Constellations

| Cluster | Theme | Color |
|---------|-------|-------|
| **Agentic Systems** | Guru — AI-First Educational OS | Cyan |
| **Product Engineering** | Meta SWE internships | Blue |
| **Applied ML & Vision** | Blink AI — accessibility assistant | Purple |
| **Open Source** | Live GitHub heatmap | Green |
| **Current Focus** | Rust, LLM fine-tuning, WebGPU, CUDA, distributed systems | Orange |

---

## Features

### 3D Scene
- Five interactive constellations with central + satellite nodes, pulsing connections, and orbiting skill labels
- Real-time GitHub contribution heatmap rendered as a 3D grid with wave-pulse animation
- 2,000-particle starfield with vertical breathing
- Bloom postprocessing for neon glow
- Dashed inter-cluster links with flowing dot particles

### Camera & Navigation
- GSAP-driven cinematic camera fly-throughs between clusters
- Warp tunnel effect (400 additive-blended streaks) during transitions
- Drag-to-orbit with auto-rotate via OrbitControls
- Keyboard shortcuts: `/` search, `S` shuffle, `M` mute, `Esc` close

### Progressive Disclosure Labels
- Core node labels at 0.85 baseline opacity — always readable
- Satellite labels ghosted at 0.35 baseline, bloom to 1.0 on cluster hover with scale animation
- Distance-based depth fading (floor 0.15) so far nodes stay visible
- Smooth lerp transitions (0.06 factor) for a "waking up" feel
- All labels use `sprite` mode to always face the camera with glassmorphism backdrop blur

### AI Search Orchestrator
- Natural-language command bar routes queries to the matching constellation
- Keyword matching with optional Cloudflare Workers AI backend (Llama 3.1)
- Graceful local fallback when no worker is configured

### Sound Design
- Procedural Web Audio API synthesis — zero asset files
- Seven cinematic sound effects: warp whoosh, node ping, unfocus click, boot chord, confirm chime, shuffle scatter, error buzz
- Stereo panning for spatial audio
- Global mute toggle

### Boot Sequence
- Terminal-style typewriter intro with ascending synth chord
- Five lines revealing system initialization before the scene fades in

### Resume
- Print-optimized HTML resume at `/resume.html` (Times New Roman, single-page PDF)
- Toolbar with back-to-portfolio link and print button (hidden in `@media print`)

---

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Production build
npm run build
npm run preview
```

### Optional: AI Worker

To enable the cloud-powered orchestrator (instead of local keyword matching):

```bash
cd worker
npx wrangler deploy
```

Then set `VITE_WORKER_URL` in your environment to the deployed worker URL.

---

## Project Structure

```
src/
├── components/
│   ├── Scene.jsx            # R3F Canvas, lights, postprocessing
│   ├── Cluster.jsx          # Core + satellite nodes, pulse lines, corona
│   ├── GithubCluster.jsx    # 3D contribution heatmap
│   ├── LearningCluster.jsx  # Current-focus constellation
│   ├── SkillOrbit.jsx       # Orbiting skill text labels
│   ├── CameraRig.jsx        # GSAP camera transitions
│   ├── WarpTunnel.jsx       # Warp-speed particle streaks
│   ├── InterClusterLinks.jsx# Dashed links between clusters
│   ├── Particles.jsx        # Background starfield
│   ├── Overlay.jsx          # HUD: identity, stats, search, legend
│   ├── DetailPanel.jsx      # Slide-in project details
│   ├── BootSequence.jsx     # Terminal boot animation
│   └── ErrorBoundary.jsx    # Graceful crash handling
├── lib/
│   ├── sound.js             # Procedural Web Audio synth
│   ├── orchestrator.js      # Search routing + AI fallback
│   └── github.js            # Live GitHub API integration
├── data/
│   └── portfolio.json       # Identity, clusters, skills, learning
└── App.jsx                  # Root: state, routing, wiring
public/
├── resume.html              # Printable resume
└── fonts/                   # Custom fonts
worker/
├── index.js                 # Cloudflare Worker (Workers AI)
└── wrangler.toml
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| 3D Engine | Three.js + React Three Fiber + drei |
| Postprocessing | @react-three/postprocessing (Bloom) |
| Animation | GSAP (camera), Framer Motion (UI panels) |
| Styling | Tailwind CSS + glassmorphism |
| Audio | Web Audio API (procedural synthesis) |
| Data | GitHub public API (contributions + profile) |
| AI | Cloudflare Workers AI (optional) |
| Build | Vite |

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `/` | Focus search bar |
| `S` | Shuffle to random constellation |
| `M` | Toggle mute |
| `Esc` | Close focused panel |
| Click + drag | Orbit camera |

---

## License

MIT
