# UC Services Dashboard

React app that lets call-center staff find which urgent care clinics have qualified staff for a service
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
- **Design system**: HCA's private `@neutron/react` is replaced by `src/ui/neutron.tsx` + `src/ui/neutron.css`
  (same component props, custom styles). The alias lives in `vite.config.ts` and `tsconfig.json`.
- **Map**: without an Azure Maps key, the map view uses Leaflet with a CARTO/OpenStreetMap basemap
  (`src/components/Map/OpenStreetMap.tsx`). Set `VITE_AZURE_MAPS_KEY` to use Azure Maps instead.

## Deployment

Every push to `main` runs the tests, builds the mock-data site and publishes it to GitHub Pages
(`.github/workflows/deploy-pages.yml`). In the repository settings, set **Pages → Source** to **GitHub Actions**.

See `RESTORATION_NOTES.md` for which files were restored exactly from the original code and which were reconstructed.
