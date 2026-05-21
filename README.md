# ADAGDS Architecture

Adaptive Distributed Application Generation and Deployment System (ADAGDS) generates multiple themed Quran apps from a single base config, using a master-worker pipeline and a lightweight deployment server with a live dashboard.

## High-level flow

1. `start.js` loads the base app definition from `quran_app.json`.
2. `system/resourceAnalyzer.js` probes CPU, RAM, and GPU and decides scale.
3. `system/configGenerator.js` writes per-tenant configs into `configs/`.
4. `system/master.js` schedules jobs and spawns worker processes.
5. `system/worker.js` runs `system/appGenerator.js` to scaffold each app into `output/`.
6. `system/deployer.js` serves the dashboard and hosts built web bundles.

## Architecture diagram

```mermaid
graph TD
  A[start.js] --> B[quran_app.json]
  A --> C[resourceAnalyzer]
  C --> D[capacity decision]
  D --> E[configGenerator]
  E --> F[configs/*.json]
  A --> G[master]
  G --> H[jobScheduler]
  G --> I[worker processes]
  I --> J[appGenerator]
  J --> K[templates/*.tpl]
  J --> L[output/appN]
  G --> M[logger]
  A --> N[deployer]
  N --> O[dashboard UI]
  N --> P[static app hosting]
```

## Core subsystems

### 1) Orchestration and scheduling
- `system/master.js` is the coordinator. It spawns worker processes, dispatches jobs, and reacts to completion or failure.
- `system/jobScheduler.js` tracks job queue, worker state, retries, progress, and summary stats.
- `system/faultHandler.js` retries work with exponential backoff and records dead-letter entries when retries are exhausted.

### 2) Generation pipeline
- `system/configGenerator.js` creates per-tenant configs. It varies theme colors and assigns ports and base URLs.
- `system/appGenerator.js` renders templates and writes a complete React Native + web scaffold into `output/appN/`.
- `templates/` contains all file blueprints (app files, components, screens, navigation, theme).
- `quran_app.json` provides base metadata and Quran data; app-specific configs reference it.

### 3) Deployment and dashboard
- `system/deployer.js` runs an Express server on port 3000.
- It serves `system/dashboard/` as the live UI.
- It mounts built web bundles under `/appN` when `output/appN/web-build` exists.
- It auto-builds the first two apps after all scaffolding completes (npm install + webpack).

### 4) Observability
- `system/logger.js` writes structured logs to `logs/` and broadcasts events to the dashboard using SSE.
- Per-worker logs are written to `logs/worker-<id>.log`.

## Directory layout (key paths)

- `start.js`: system entry point.
- `quran_app.json`: base config and Quran data source.
- `configs/`: generated per-tenant configs.
- `system/`: orchestration, scheduling, generation, deployment, logging.
- `templates/`: scaffold templates.
- `output/`: generated app projects (one folder per tenant).
- `logs/`: master and worker logs.

## Runtime behavior

- The number of generated apps and worker processes scales with machine capacity.
- Each worker builds a single app from the templates and config data.
- After all apps are scaffolded, the deployer auto-builds the first two apps and mounts them.

## Data flow summary

- Base data and metadata: `quran_app.json`.
- Tenant config: `configs/app_XX.json`.
- Template rendering: `templates/` -> `output/appN/`.
- Web build output: `output/appN/web-build` (served by deployer).

## Local usage

- Start full pipeline (analyze → generate → deploy): `npm run start`
- Start dashboard only (no scaffolding): `npm run dev`
- Dashboard: http://localhost:3000/
- Apps (after build): http://localhost:3000/app1 and http://localhost:3000/app2
