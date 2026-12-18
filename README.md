# KAIJU CRISIS — Retro 3D Arcade Tic-Tac-Toe

A playable late-1990s retro 3D arcade Tic-Tac-Toe game built with **Next.js (App Router)**, **React**, **TypeScript (strict mode)**, **Three.js / React Three Fiber**, **GSAP**, **Zustand**, and an original **Web Audio API** synthesizer.

Two towering coastal combatants — **GORAX (Player 1 — `X`)** and **MEKATRON (Player 2 / CPU — `O`)** — fight over nine destructible Japanese miniature city districts arranged in a classic 3×3 Tic-Tac-Toe grid.

---

## Features

- **Real-Time PS1-Inspired 3D Arena:** Fixed elevated front-facing perspective camera, custom GLSL pixel-wave ocean shader with surf foam and sunset shimmer, procedural pixel-art sunset sky & harbor crane skyline, raised beveled concrete seawall island with coastal rocks.
- **Seeded Procedural Miniature City:** Nine recognizable coastal Japanese city blocks featuring lit pixel windows, rooftop water towers, AC units, antennas, striped shop awnings, Japanese signage (`ホテル`, `♨`), dashed asphalt roads, and zebra crosswalks.
- **Articulated 3D Characters:** Custom low-poly hierarchical rigs for **Gorax** (faceted purple kaiju with curved ivory horns, roaring jaw, claws, and pulsing magenta crystals) and **Mekatron** (armored white/navy combat mecha with crimson accents, cyan horizontal visor, and glowing circular chest reactor).
- **Choreographed Attacks & Scripted Destruction:** GSAP attack timelines with twin magenta energy claw slashes (Gorax) and charging cyan chest-reactor laser beams (Mekatron), expanding shockwaves, pooled instanced debris & smoke, impact camera shake, and ground-embedded glowing `X` / `O` craters.
- **Game Modes & Unbeatable AI:**
  - **2 Players (Local Versus)**
  - **1 Player vs CPU Mekatron** with **Easy**, **Normal**, and **Hard** (alpha-beta Minimax, proven unbeatable across the full game tree)
- **Authentic Retro Arcade HUD & Controls:** Custom SVG `KAIJU CRISIS` wordmark, hand-crafted pixel-art SVG portraits, angled fighting-game scoreboard, turn indicator, animated city reconstruction on **New Game / Rematch** (preserving scores), Pause/Resume (pausing active GSAP timelines & AI timers), and responsive desktop + mobile portrait framing.
- **Original Web Audio Synthesizer:** Zero external audio file dependencies — synthesized retro SFX (hover, select, kaiju roar, claw slash, mecha servo, laser charge/fire, explosions, victory fanfare, draw chord) + toggleable 16-bit BGM persisted in `localStorage`.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Language:** TypeScript (strict + `noUncheckedIndexedAccess`)
- **Styling:** Tailwind CSS v4 + Google Pixel Fonts (`Press Start 2P`, `Silkscreen`)
- **3D Engine:** Three.js, React Three Fiber (`@react-three/fiber`), `@react-three/drei`
- **Animation:** GSAP
- **State:** Zustand (explicit Finite State Machine)
- **Audio:** Web Audio API
- **Testing:** Vitest

---

## Getting Started

### Prerequisites

- Node.js 20+ and npm 10+

### Installation

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Development Visual Reference Preview:** Append `?preview=reference` (`http://localhost:3000/?preview=reference`) during `npm run dev` to inspect the mid-game reference composition (`X / _ / O`, `_ / X / _`, `O / _ / _`, score `01 - 01`, hovered bottom-right district). This mode is disabled in production builds.

---

## Controls

- **Mouse / Touch:** Hover/tap any intact city district to target and attack.
- **Keyboard (Gameplay):** Keys `1`–`9` select districts (top-left to bottom-right); `Esc` pauses/resumes.
- **Keyboard (Menus):** `ArrowUp` / `ArrowDown` (or `W` / `S`) navigate options; `Enter` / `Space` confirm.

---

## Testing & Verification

```bash
# Run unit tests (game rules, all 8 win lines, draws, exhaustive Minimax proof, store FSM invariants)
npm test

# TypeScript strict check
npm run typecheck

# ESLint validation
npm run lint

# Production build check
npm run build
```

---

## Architecture Overview

```text
src/
├── app/                   # Next.js App Router layout, fonts, global arcade CSS, entry page
├── components/
│   ├── game/              # Game orchestrator, SSR-safe WebGL Canvas + fallback, Camera, Lighting
│   ├── environment/       # GLSL Ocean shader, WaterFoam, SunsetSky, Harbor Skyline, Island seawall
│   ├── board/             # Seeded BuildingGenerator, Building, Road, District, TargetIndicator, DestroyedDistrict, PlayerSymbol
│   ├── characters/        # Articulated 3D Gorax & Mekatron rigs + GSAP attack timelines
│   ├── effects/           # ClawSlash, LaserBeam, Shockwave, pooled Debris & Smoke, VictoryLine
│   ├── hud/               # Scoreboard, SVG GameLogo, PixelPortraits, TurnIndicator, GameControls
│   └── menus/             # MainMenu, DifficultyMenu, PauseMenu, VictoryMenu
├── store/                 # Zustand FSM (gameStore.ts) & persisted audio preferences (audioStore.ts)
├── lib/                   # Pure gameLogic, alpha-beta minimax, procedural pixel CanvasTextures, Web Audio synth, seededRandom, constants
├── types/                 # Strict TypeScript definitions
└── tests/                 # Vitest suites for gameLogic, minimax, and gameStore
```

### Key Engineering Decisions

- **Pure Game Logic & Explicit FSM:** Win/draw evaluation and Minimax AI live in pure TypeScript modules decoupled from R3F rendering. `gameStore.ts` tracks explicit phases (`MENU`, `DIFFICULTY_SELECTION`, `INTRO`, `PLAYER_TURN`, `AI_THINKING`, `ATTACK_ANIMATION`, `DESTRUCTION`, `VICTORY`, `DRAW`, `PAUSED`, `REBUILDING`) with `moveToken` / `matchId` guards so React Strict Mode, pauses, or restarts never trigger duplicate turns or double-scoring.
- **Zero-Allocation Render Loop & Pooling:** `Debris`, `Smoke`, `WaterFoam`, and laser charge orbs use pooled `InstancedMesh` instances with shared module-level scratch vectors/matrices, keeping frame pacing smooth without triggering React state updates inside `useFrame`.
- **Client-Only WebGL Loading:** `GameCanvas` is loaded with `next/dynamic(..., { ssr: false })` and wrapped in a WebGL error/support boundary.

---

## Deploying to Vercel

This project runs 100% client-side with zero backend or environment variable requirements:

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Leave the default Next.js build settings (`npm run build`) and click **Deploy**.
