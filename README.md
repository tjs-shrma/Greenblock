# GreenBlock

Frontend-only neighborhood sustainability web app built with **React + Vite + TypeScript + Tailwind CSS + shadcn/ui + Recharts + Motion**. All data is pre-seeded with realistic sample data and saved locally in browser `localStorage` (no backend required).

## How to Run

Open a terminal inside the `greenblock` folder:

```powershell
npm install
npm run dev
```

> **Windows PowerShell tip:** If PowerShell says `npm.ps1 cannot be loaded because running scripts is disabled`, run `npm.cmd install` and `npm.cmd run dev` instead (or run inside Command Prompt `cmd`).

Then open the local URL printed in the terminal (usually `http://localhost:5173`).

## Routes

- `/` — Landing page placeholder (with **Launch App** button linking to `/app`)
- `/app` — Overview dashboard
- `/app/waste` — Interactive garbage map & staff status tracking
- `/app/tracker` — Water & electricity consumption tracker with saving goal slider
- `/app/community` — Challenges, point rules, and block/resident leaderboard

## What Each Folder Does

- `src/styles/` — All theme colors in `theme.css` (`#0B3D2E` forest green, `#B6FF3B` lime, `#F6FBF4` off-white, aqua accent) so visual themes can be swapped in one place.
- `src/data/` — TypeScript types (`types.ts`) and pre-seeded sample data (`sampleData.ts`: 30 days of usage, 10 waste reports, 3 challenges, 4 blocks).
- `src/lib/` — Pure logic with zero UI: point rules & Eco Score math (`rules.ts`), image compression up to ~800px wide (`image.ts`), and safe `localStorage` read/write (`storage.ts`).
- `src/store/` — Central React Context (`useGreenBlockStore.tsx`) that components call to read data and trigger actions.
- `src/components/` — Reusable UI components and `ui/` shadcn primitives (easy to swap with v0-designed components).
- `src/pages/` — Route-level page components.
