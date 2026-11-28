/**
 * Mock API for running the React app without the ASP.NET Core backend.
 *
 * Enabled with `npm run dev:mock` (VITE_USE_MOCKS=true). It wraps window.fetch and answers
 * the four endpoints the app calls; any other request goes to the real fetch.
 *
 * Data lives in ./data/*.json. /api/servicesdashboard is computed the way the stored procedure
 * Shift_SelectServicesDashboardByClinicIdCertIdDate is described in the wiki: the base clinic
 * (distance '0.0') plus every clinic within a 20-mile radius, with that clinic's hours for the
 * certification and date.
 */
import certifications from './data/certifications.json';
import clinics from './data/clinics.json';
import hours from './data/hours.json';
import type { DashboardClinic } from '@/models';

/** A clinic in clinics.json: the /api/servicesdashboard item shape minus distance and hours. */
export type MockClinic = Omit<DashboardClinic, 'distance' | 'certificationHours'>;

/** "Cypress, TX, 77433" -> { city: "Cypress", state: "TX" } */
export const parseLocation = (location: string) => {
  const [city = '', state = ''] = location.split(',').map((p) => p.trim());
  return { city, state };
};

type HoursTable = Record<string, Record<string, Record<string, string[]>>>;

export const RADIUS_MILES = 20;
const LATENCY_MS = 300;

/** Great-circle distance in miles. */
export const distanceMiles = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
};

const toYmd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Resolves hours for a clinic/cert/date. Accepts exact YYYY-MM-DD keys, or 'today'/'tomorrow' relative to now. */
export const lookupHours = (table: HoursTable, clinicId: string, certId: string, dateStr: string, now = new Date()): string[] => {
  const byDate = table[clinicId]?.[certId];
  if (!byDate) return [];
  if (byDate[dateStr]) return byDate[dateStr];
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (dateStr === toYmd(now)) return byDate.today ?? [];
  if (dateStr === toYmd(tomorrow)) return byDate.tomorrow ?? [];
  return [];
};

export const buildServicesDashboard = (
  allClinics: MockClinic[],
  table: HoursTable,
  clinicId: string,
  certId: string,
  dateStr: string,
  now = new Date()
): DashboardClinic[] => {
  const base = allClinics.find((c) => c.clinicId === String(clinicId));
  if (!base) return [];
  const [baseLng, baseLat] = base.coordinates;
  return allClinics
    .map((c) => ({
      c,
      miles: c.clinicId === base.clinicId ? 0 : distanceMiles(baseLat, baseLng, c.coordinates[1], c.coordinates[0]),
    }))
    .filter(({ miles }) => miles <= RADIUS_MILES)
    .sort((a, b) => a.miles - b.miles)
    .map(({ c, miles }) => ({
      ...c,
      distance: miles.toFixed(1),
      certificationHours: lookupHours(table, c.clinicId, String(certId), dateStr, now),
    }));
};

const json = (body: unknown, status = 200) =>
  new Promise<Response>((resolve) =>
    setTimeout(() => resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })), LATENCY_MS)
  );

export const handleMockRequest = (url: URL): Promise<Response> | null => {
  switch (url.pathname.toLowerCase()) {
    case '/api/certifications':
      return json(certifications);
    case '/api/clinics':
      return json((clinics as unknown as MockClinic[]).map(({ clinicId, name, location }) => ({ id: clinicId, name, ...parseLocation(location) })));
    case '/api/servicesdashboard': {
      const certId = url.searchParams.get('certId') ?? '';
      const clinicId = url.searchParams.get('clinicId') ?? '';
      const date = url.searchParams.get('date') ?? toYmd(new Date());
      return json(buildServicesDashboard(clinics as unknown as MockClinic[], hours as unknown as HoursTable, clinicId, certId, date));
    }
    case '/api/azure-maps-token':
      // No token service without the backend. Set VITE_AZURE_MAPS_KEY to use the map in mock mode.
      return json({ error: 'Azure Maps token is not available in mock mode' }, 503);
    default:
      return null;
  }
};

export const installMockApi = () => {
  const realFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(raw, window.location.origin);
    if (url.origin === window.location.origin) {
      const mocked = handleMockRequest(url);
      if (mocked) return mocked;
    }
    return realFetch(input, init);
  };
  console.info('[mock api] enabled — serving /api/* from src/mocks/data');
};
