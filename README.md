# RoutineOS

> A gentle, local-first wellness & routine companion. **Plan · Track · Grow.**
> Mobile-first installable **React PWA** — soft, calm, encouraging.

This is a React + Vite implementation of the RoutineOS design prototype. It recreates
the full experience: onboarding → dashboard → insights → measurements → settings, with
working state persisted to `localStorage`, a branded splash screen, light/dark themes,
and offline-capable PWA install.

## Tech

- **React 18** + **Vite 5**
- **Chart.js 4** for the trend / doughnut / metric charts
- **vite-plugin-pwa** (Workbox) for the manifest + offline service worker
- Design system as CSS variables in [`src/styles/routineos.css`](src/styles/routineos.css)

## Getting started

```bash
npm install
npm run dev      # local dev server (http://localhost:5173)
npm run build    # production build → dist/
npm run preview  # preview the production build
```

## Project structure

```
index.html                 ← app shell (fonts, meta, root)
vite.config.js             ← Vite + PWA (manifest, service worker, runtime caching)
src/
  main.jsx                 ← entry + SW registration
  App.jsx                  ← state, persistence, router, add-routine sheet, splash
  styles/routineos.css     ← design system: tokens, type, components, light + dark
  lib/
    ros.js                 ← store + frequency engine + analytics engine (framework-free)
    asset.js               ← base-URL-aware public asset resolver
  components/
    ui.jsx                 ← icons, ProgressRing, TaskCard, BottomNav, splash, toast
    Onboarding.jsx         ← Welcome · Profile · Body · Categories · Routines · Ready
    Dashboard.jsx          ← Home (greeting, progress ring, today's routines, streaks)
    Analytics.jsx          ← Insights (wellness/consistency scores, trends, heatmap)
    Measurements.jsx       ← Body (weight goal, per-metric trends, history)
    Settings.jsx           ← theme, export/import, demo data, reset
public/assets/             ← app icon + splash wordmark
```

## Data

`src/lib/ros.js` is intentionally **UI-agnostic** — the same shape the original prototype
exposed. It owns persistence (`load` / `save` / `reset`), the **frequency engine**
(`dueToday`, `todayProgress`, `periodInfo`) and the **analytics engine** (`currentStreak`,
`completionRate`, `categoryPerf`, `heatmap`, `wellnessScore`, `consistencyScore`, …).

State persists to `localStorage["routineos.db.v1"]`. **Settings → Load demo data** fills
a balanced sample journey; **Reset app** clears everything. To go cloud (e.g. Supabase),
swap only the persistence layer — the engines stay identical.

## Deploy (Netlify)

A [`netlify.toml`](netlify.toml) is included (build `npm run build`, publish `dist`, SPA
fallback + no-cache headers for the shell). Push to GitHub and import the repo in Netlify.

## PWA / offline

`vite-plugin-pwa` generates the web manifest (name, theme color `#9576D6`, standalone
display, maskable icon) and a Workbox service worker that precaches the app shell and
runtime-caches Google Fonts — so launches are instant and work offline.
