# CodeVerse 🏙️

**Explore Your Codebase as a Living 3D World**

A hackathon-grade web application that transforms GitHub repositories or uploaded ZIP files into interactive 3D cities. Built with zero paid AI APIs — everything runs on a Rule-Based Intelligence Engine with optional local AI via Ollama/LM Studio.

![Tech Stack](https://img.shields.io/badge/React-18-blue) ![Three.js](https://img.shields.io/badge/Three.js-R3F-green) ![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue) ![Zero API Cost](https://img.shields.io/badge/AI-Zero%20Cost-purple)

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Features

- **Premium Landing Page** — Animated 3D floating city with neon effects and particle systems
- **Repository Analysis** — GitHub URL or ZIP upload with cinematic loading sequence
- **3D City Generation** — Files → Buildings, Folders → Districts, Dependencies → Roads
- **Building Interaction** — Click buildings for detailed metrics, charts, and code smells
- **Smart Insights** — Rule-based AI generates strengths, weaknesses, recommendations
- **Dependency Mode** — Glowing roads with visual dependency graph
- **Bug Monsters** — Dragons, zombies, ghosts visualize code issues
- **Git Time Machine** — Timeline slider shows code evolution
- **Developer District** — Contributor activity and heatmaps
- **Quest System** — XP, badges, and achievements
- **AI Advisor Robot** — Holographic assistant powered by rules (+ optional Ollama)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| UI | React 18, TypeScript, Tailwind CSS, Framer Motion |
| 3D | Three.js, React Three Fiber, Drei, Postprocessing |
| State | Zustand |
| Charts | Recharts |
| Icons | Lucide React |
| AI | Rule-Based Engine + Optional Ollama/LM Studio |

## Architecture

```
src/
├── components/     # UI panels, dashboard, loading screen
├── pages/          # Landing, City views
├── hooks/          # City layout, selection hooks
├── services/       # Analyzer, rule engine, local AI
├── store/          # Zustand global state
├── three/          # R3F scene, buildings, roads, monsters
├── utils/          # Layout algorithms, constants
└── types/          # TypeScript interfaces
```

## Demo Mode

Click **"Watch Demo"** on the landing page to explore a fully populated demo city without uploading anything.

## Optional Local AI

If Ollama (`localhost:11434`) or LM Studio (`localhost:1234`) is running, the AI Advisor automatically uses local models. Otherwise, it falls back to the Rule-Based Intelligence Engine — fully offline, zero cost.

## License

MIT — Built for hackathon excellence.
