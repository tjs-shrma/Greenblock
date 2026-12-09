# GreenBlock

Frontend-only neighborhood sustainability web app built with **React + Vite + TypeScript + Tailwind CSS + shadcn/ui + Recharts + Motion**. All points, totals, rankings, Eco Score, and control-room stability levels are **derived live from raw records** saved in browser `localStorage` (no backend required).

## How to Run

Open a terminal inside the `greenblock` folder:

```powershell
npm.cmd install
npm.cmd run dev
```

> **Windows PowerShell tip:** If `npm run dev` shows a script execution policy error (`npm.ps1 cannot be loaded`), use `npm.cmd run dev` (or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once).

Then open the local URL printed in the terminal (usually `http://localhost:5173`).

## Routes

- `/` — Landing page placeholder (with **Launch App** button linking to `/app`)
- `/app` — Overview dashboard
- `/app/waste` — Interactive SVG garbage map & staff status tracking (`Pending → Assigned → Completed`)
- `/app/tracker` — Water & electricity consumption tracker, goal slider, and usage correction audit log
- `/app/community` — Challenges, predefined points rulebook, and fair-tie block/resident leaderboard
- `/app/control` — **Latveria Resource Control System** (dark control room with live Water/Energy stability gauges & warning banners)

## What Each Folder Does

- `src/styles/` — All theme colors in `theme.css` (`#0B3D2E` forest green, `#B6FF3B` lime, `#F6FBF4` off-white, aqua accent) so visual themes can be swapped in one place.
- `src/data/` — TypeScript types (`types.ts`) and pre-seeded raw records (`sampleData.ts`: 30 days of usage + 1 planted wrong entry, 10 waste reports, 3 challenges, 4 blocks, 6 residents).
- `src/lib/` — Pure derived rules & Eco Score/stability math (`rules.ts`), image compression up to ~800px wide (`image.ts`), and safe `localStorage` read/write (`storage.ts`).
- `src/store/` — Central React Context (`useGreenBlockStore.tsx`) that components call to read derived data and trigger record updates.
- `src/components/` — Reusable UI components and `ui/` shadcn primitives (easy to swap with v0-designed components).
- `src/pages/` — Route-level page components.
