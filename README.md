# DreamBase Viewer

**Live site:** [https://t3dy.github.io/BetterDreambaseChunks/](https://t3dy.github.io/BetterDreambaseChunks/)

A segment-first knowledge archaeology browser for exploring ideas extracted from 132,460 conversation segments across 9 sources. Built with React + TypeScript + Vite.

## What It Does

DreamBase Viewer is a research workbench for navigating a personal knowledge archive. It inverts the traditional conversation-first approach: instead of scrolling through 200-message threads, you browse **scored segments** and **extracted ideas** directly, then drill into the source conversations when you need context.

### Views

| View | Purpose |
|------|---------|
| **Ideas** (852) | Browse all extracted ideas with filters for category, maturity, source, score range, and extraction method |
| **Games** | Game ideas only (alchemy, roguelikes, music RPGs, narrative adventures, autobattlers) |
| **DH** | Digital humanities ideas (scholarly tools, knowledge infrastructure, educational platforms, creative generators) |
| **Segments** (17,039) | Browse scored conversation segments sorted by composite score |
| **Bundles** (61) | Pipeline funnel visualization showing the extraction process: 132K segments → 98 Claude-extracted ideas |
| **Pipeline** | Stats dashboard: classification breakdown, score distribution, source analysis, component means |
| **Docs** (47) | Project documentation rendered inline — architecture, evaluations, design specs, idea summaries |

### The Pipeline

```
2M+ raw messages
  → 132,460 segments (segmented by conversation boundaries)
  → 127,803 scored (composite = game*1.2 + DH*1.2 + novelty*1.5 + density*0.8 + creative*1.0)
  → 2,852 above threshold (score >= 20)
  → 100 selected (top by composite score)
  → 81 after dedup (19% cross-source duplicates removed)
  → 61 bundled (grouped by conversation)
  → 98 ideas extracted (by 6 parallel Claude Code agents)
```

### Idea Categories

- **73 game ideas** across 9 thematic clusters: alchemy/esoteric, roguelikes, Monteverdi/music, Kenelm Digby, narrative/literary, classic reimaginings, autobattlers, nature/misc
- **17 app ideas** — scholarly tools, knowledge infrastructure, creative generators
- **6 educational ideas** — learning tools, interactive editions, exploration games
- **2 other ideas**

## Architecture

```
megabase.db ─────────┐
manifest.json ────────┼──→ export_viewer_data.py ──→ viewer/public/data/*.json
result_*.json ────────┘
md/*.md ──────────────────→ docs.json

Static JSON ──→ React app (loads at startup, client-side filtering/sorting)
             ──→ GitHub Pages (zero backend)
```

### Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8
- **Routing:** react-router-dom v7
- **State:** React Context (3 providers: Data, Filter, Navigation)
- **Styling:** CSS Modules with design tokens (specimen-lab aesthetic)
- **Charts:** Raw SVG (no charting library)
- **Deployment:** GitHub Pages (static, no server)
- **Data:** Pre-exported JSON from SQLite (~15 MB uncompressed)

### Data Export

```bash
cd megabase
python export_viewer_data.py  # generates viewer/public/data/*.json
```

### Development

```bash
cd viewer
npm install
npm run dev       # http://localhost:5173/BetterDreambaseChunks/
npm run build     # production build in dist/
```

### Deployment

```bash
cd viewer
npm run build
cp dist/index.html dist/404.html                    # SPA routing
cp -r public/data dist/data                          # static JSON
cd dist && git init && git checkout -b gh-pages
git add -A && git commit -m "Deploy"
git remote add origin https://github.com/t3dy/BetterDreambaseChunks.git
git push -u origin gh-pages --force
```

## Design System

Dark theme with dual-tone palette:
- **Cold zone** (backgrounds): deep blue-black (#0a0a0f → #1a1a2e)
- **Warm zone** (signal): amber/gold (#f0a030, #d4a017) for scores and emphasis
- Score bands: gold (40+), amber (30-40), blue (20-30), gray (10-20)
- Score components: game (orange), DH (cyan), novelty (purple), density (gray), creative (green)

See the **Docs** tab on the live site for full documentation including:
- AESTHETIC_SYSTEM.md — Visual language and color tokens
- COMPONENT_MAP.md — 39 React components with TypeScript props
- RABBIT_HOLE_MECHANICS.md — Navigation flows and user journeys
- DATA_CONTRACT.md — JSON shapes consumed by the frontend
- PIPELINE_EVALUATION.md — Full pipeline analysis
- AGENTS.md — Claude Code agent architecture
- GAMEIDEASUMMARIES.md — 73 game ideas in 9 clusters
- DIGIHUMIDEAS.md — 25 non-game ideas in 5 clusters

## License

Personal project. Source data is from a private knowledge archive.
