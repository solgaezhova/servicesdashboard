// PROVISIONAL: original dashboardUtils.ts not yet seen. Signatures inferred from call sites;
// coordinate shape confirmed from a real API response.
import type { Coordinates, DashboardClinic, Marker } from '@/models';

type Cache = { [key: string]: { data: DashboardClinic[]; timestamp: number } };

/** Escapes special characters so user input can be used inside a RegExp. */
export const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Formats 'today' | 'tomorrow' as YYYY-MM-DD for the API. Format confirmed by wiki (date={YYYY-MM-DD}). */
export const formatDashboardDate = (date: 'today' | 'tomorrow'): string => {
  const d = new Date();
  if (date === 'tomorrow') d.setDate(d.getDate() + 1);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

/** Returns cached data if fresh, otherwise calls fetchFn and stores the result. */
export const getOrFetchDashboardData = async ({
  cache,
  cacheKey,
  expirationMs,
  fetchFn,
  setCache,
}: {
  cache: Cache;
  cacheKey: string;
  expirationMs: number;
  fetchFn: () => Promise<DashboardClinic[]>;
  setCache: (cb: (prev: Cache) => Cache) => void;
}): Promise<{ data: DashboardClinic[]; fromCache: boolean }> => {
  const entry = cache[cacheKey];
  if (entry && Date.now() - entry.timestamp < expirationMs) {
    return { data: entry.data, fromCache: true };
  }
  const data = await fetchFn();
  setCache((prev) => ({ ...prev, [cacheKey]: { data, timestamp: Date.now() } }));
  return { data, fromCache: false };
};

/** Returns the [lng, lat] pair when it is a valid coordinate, otherwise null. */
export const validateCoordinates = (coords?: unknown): Coordinates | null => {
  if (!Array.isArray(coords) || coords.length !== 2) return null;
  const [lng, lat] = coords;
  if (typeof lng !== 'number' || typeof lat !== 'number' || Number.isNaN(lng) || Number.isNaN(lat)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) return null;
  return [lng, lat];
};

/** Converts clinics to map markers; the selected clinic is highlighted. Clinics without valid coordinates are skipped. */
export const buildMarkers = (clinics: DashboardClinic[], selectedClinicId: string): Marker[] =>
  clinics.flatMap((c) => {
    const position = validateCoordinates(c.coordinates);
    if (!position) return [];
    return [
      {
        position,
        key: c.clinicId,
        name: c.name,
        certificationHours: c.certificationHours ?? [],
        address: c.address ?? '',
        location: c.location ?? '',
        phoneNumber: c.phoneNumber ?? '',
        distance: c.distance,
        isSelected: c.distance === '0.0' || c.clinicId === selectedClinicId,
      },
    ];
  });
