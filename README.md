# Lift Coach

A personal strength-training coach. Installable web app (PWA), works offline, no account, no backend.
All data stays on the phone (IndexedDB). Back it up with Settings → Export JSON.

**Live:** https://ppaul-git.github.io/lift-coach/

## Install on your phone

1. Open the live link in **Chrome** (Android) or **Safari** (iPhone).
2. Android: ⋮ menu → **Install app** (or *Add to Home screen*). iPhone: Share → **Add to Home Screen**.
3. Open it once while online; after that it works offline at the gym.

Updates install themselves the next time you open the app online.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (calories, progression, program, check-in, demo data)
npm run build      # production build in dist/
```

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`: tests → build (with `GH_PAGES=1` so assets are served from `/lift-coach/`) → GitHub Pages.
Free alternative: `npm run build`, then drag `dist/` onto Netlify Drop (build without `GH_PAGES` so the base path is `/`).

## How it works

- `src/core/`: pure logic, unit-tested
  - `nutrition.ts`: Mifflin-St Jeor × activity factor, goal surplus, protein, target gain rate
  - `exercises.ts`: exercise library, home progression ladders, equipment/injury filtering
  - `program.ts`: rule-based program generator (full body / upper-lower), time budget
  - `progression.ts`: double progression with plain-English reasons, miss streak → deload
  - `checkin.ts`: weekly weight-trend check-in → calorie nudges
- `src/data/`: IndexedDB storage, backup, demo data
- `src/screens/`: UI
