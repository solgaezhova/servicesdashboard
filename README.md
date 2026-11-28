# Clinic Services Dashboard

React app that lets call-center staff find which clinics have qualified staff for a service
today or tomorrow, with nearby clinics shown as a list or on a map.

This repository holds a restored copy of the React frontend (`call-center-react-app`) that runs
**without the backend**, on mock data and custom styles.

## Run locally

```
cd call-center-react-app
npm install
npm run dev:mock        # http://localhost:5173, mock API, no backend needed
npm test                # unit tests (Vitest)
```

Other scripts: `npm run dev` / `npm run build` target the real ASP.NET Core backend
(build output goes to `../call-center-dashboard-app/wwwroot`); `npm run build:pages` builds the static
GitHub Pages site into `dist/`.

## How it works without the backend

- **Mock API**: `src/mocks/mockApi.ts` answers `/api/certifications`, `/api/clinics` and
  `/api/servicesdashboard` from `src/mocks/data/*.json`. Nearby clinics are computed like the
  production stored procedure: the selected clinic (distance `0.0`) plus every clinic within 20 miles.
  Clinic names are fictional.
- **Design system**: the private `@neutron/react` design system is replaced by `src/ui/neutron.tsx` + `src/ui/neutron.css`
  (same component props, custom styles). The alias lives in `vite.config.ts` and `tsconfig.json`.
- **Map**: without an Azure Maps key, the map view uses Leaflet with a CARTO/OpenStreetMap basemap
  (`src/components/Map/OpenStreetMap.tsx`). Set `VITE_AZURE_MAPS_KEY` to use Azure Maps instead.

## Deployment

**Vercel (recommended, works with a private repo):** in Vercel choose *Add New → Project*, import this
GitHub repository and keep the defaults; `vercel.json` sets the build. Every push to `main` deploys to
production, and every pull request gets its own preview URL.

**GitHub Pages (optional):** run the *Deploy to GitHub Pages (manual)* workflow from the Actions tab, with
**Settings → Pages → Source** set to **GitHub Actions**. This needs a public repository, or GitHub Pro for a private one.

CI (`.github/workflows/ci.yml`) runs the tests and a build on every push and pull request.

See `RESTORATION_NOTES.md` for which files were restored exactly from the original code and which were reconstructed.
