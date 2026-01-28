# Copilot Instructions: Coffee Leaf AI Dashboard

## Project Overview
- **Purpose:** Web dashboard for coffee leaf disease detection, classification, and severity analysis.
- **Tech Stack:** Next.js 16, React 19, Tailwind CSS v4, shadcn/ui, Recharts, Lucide React, next-themes.
- **Structure:**
  - `dashboard_UI/` and `dashboard_UI/coffee-leaf-analysis-dashboard/` are nearly identical Next.js apps.
  - Each app has `components/`, `hooks/`, `lib/`, and `app/` directories.
  - Backend AI APIs are external (see below).

## Architecture & Data Flow
- **Image upload** triggers parallel API calls:
  - **Classification API**: `/predict` endpoint for disease class & probability.
  - **Segmentation API**: `/predict` for mask, `/severity` for impact, `/classes` for class list.
- **Results** are displayed with interactive charts, toggles, and export options.
- **No server-side image storage**; all images are kept in browser memory.

## Key Patterns & Conventions
- **Component-driven UI:**
  - Major UI in `components/` (e.g., `image-upload.tsx`, `classification-result.tsx`, `segmentation-panel.tsx`).
  - Use `hooks/` for API calls and UI state (e.g., `use-analysis-api.ts`).
  - Utility functions in `lib/`.
- **API Integration:**
  - Endpoints are hardcoded in `lib/analysis-client.ts` and `lib/api-proxy.ts`.
  - API health is checked every 30s (see `navbar.tsx`).
- **Styling:**
  - Tailwind CSS for layout and theming.
  - Theme toggling via `next-themes`.
- **Export:**
  - Results downloadable as images or JSON (see `report-download.tsx`).

## Developer Workflows
- **Install:** `npm install` (or `pnpm install`)
- **Run:** `npm run dev` (Next.js dev server at `localhost:3000`)
- **No custom build/test scripts**; use standard Next.js commands.

## API Response Examples
- **Classification:** `{ "class": "healthy", "probability": 100 }`
- **Segmentation:** `{ "mask": "data:image/png;base64,...", "classes": [...], "class_percentages": {...} }`
- **Severity:** `{ "severity_score": 3.75, "severity_level": "Negligible", "details": {...} }`

## Special Notes
- **All percentages** are multiplied by 100 for display.
- **Theme** is persisted in localStorage.
- **No server-side user data storage.**

## References
- See `README.md` in each app for full feature and API details.
- Example files: `components/image-upload.tsx`, `hooks/use-analysis-api.ts`, `lib/analysis-client.ts`.
