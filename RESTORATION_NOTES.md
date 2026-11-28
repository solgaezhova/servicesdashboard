# Restoration status

| File | Status |
|---|---|
| components/ClinicCard/ClinicCard.tsx | Complete from screenshots |
| components/SelectedClinicResults/SelectedClinicResults.tsx | Complete from screenshots |
| components/Map/Map.tsx | Lines 52-57 (getPopupOffset body) and 112-124 reconstructed |
| components/NearbyClinicsResults/NearbyClinicsResults.tsx | Lines 160-168 reconstructed; clientId needs verification |
| components/SearchForm/SearchForm.tsx | Lines 108-110 reconstructed; `neu-update-display` class to verify |
| pages/Dashboard/DashboardPage.tsx | Lines 1-50 (imports/state), 159, 209-210 reconstructed; `isSkillsVisibility` to verify (h2 text confirmed from UI) |
| App.tsx | Lines 1-12 and 57-70 reconstructed |
| AppHeader, AppFooter, AppLoading, pages/Error | PROVISIONAL (built from UI screenshots) |
| models.ts, dashboardUtils.ts | PROVISIONAL (not yet seen) |

## Still needed
- Real source for AppHeader, AppFooter, AppLoading, pages/Error
- main.tsx, loader.tsx, models.ts, dashboardUtils.ts, setupTests.ts, vite-env.d.ts, App.css
- Component CSS: Map.css, NearbyClinicsResults.css, SearchForm.css, DashboardPage.css
- package.json, vite.config.ts, tsconfig*.json (for the `@/` alias), tests/
- Backend (call-center-dashboard-app, -sdk), if needed

## Confirmed from wiki PDFs
- `loader.tsx` exports `LoadNeutronApplication` (StrictMode + router, mounts on `#root`); `main.tsx` calls it.
- `CertificationDto` = Id, Name, IsSkillsVisibility → `isSkillsVisibility` confirmed.
- Dashboard API date format is `YYYY-MM-DD`; response includes coordinates.

## Running without the backend (mock mode)
    npm install
    npm run dev:mock      # http://localhost:5173

`src/mocks/mockApi.ts` intercepts `fetch` for `/api/certifications`, `/api/clinics`,
`/api/servicesdashboard` and `/api/azure-maps-token`. Data lives in `src/mocks/data/`:

- `certifications.json`: the real `/api/certifications` response (the UI keeps only `isSkillsVisibility: true` and renames DOTExaminer/Qual Mask Fit/Quant Mask Fit)
- `clinics.json`: `/api/servicesdashboard` item shape without distance/hours: `[{ clinicId, name, address, location: "City, ST, ZIP", phoneNumber, coordinates: [lng, lat] }]`. `/api/clinics` is derived from it as `{ id, name, city, state }`. Clinic names (and cities in the second region) are fictional
- `hours.json`: `{ clinicId: { certId: { "today" | "tomorrow" | "YYYY-MM-DD": ["08:00 AM - 07:00 PM"] } } }`

Nearby clinics are computed the way the stored procedure is described: base clinic (distance `0.0`)
plus every clinic within 20 miles. The map needs `VITE_AZURE_MAPS_KEY` in `.env.mock`
(there is no token endpoint without the backend).


## Design system replacement (no @neutron/react)
`@neutron/react` is aliased (vite.config.ts + tsconfig.json) to `src/ui/neutron.tsx`, a local implementation of
NeuApp, NeuButton, NeuCard, NeuFeedback, NeuGrid, NeuSearch, NeuSelect and NeuSpacing with the same props.
Styles: `src/ui/neutron.css` (colors from production screenshots) + Bootstrap grid/utilities CSS + Nunito Sans.
The app components are unchanged. To use the real package again, remove the alias and the `@neutron/react` path in tsconfig.
