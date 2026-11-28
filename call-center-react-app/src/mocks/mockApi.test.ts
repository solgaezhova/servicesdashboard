import { describe, expect, it } from 'vitest';
import clinics from './data/clinics.json';
import { buildServicesDashboard, handleMockRequest, lookupHours, parseLocation, type MockClinic } from './mockApi';
import { buildMarkers, validateCoordinates } from '@/dashboardUtils';

const data = clinics as unknown as MockClinic[];
const now = new Date(2026, 10, 27);
const table = {
  '232': { '2': { today: ['08:00 AM - 07:00 PM'], '2026-11-30': ['exact'] } },
  '534': { '2': { tomorrow: ['noon'] } },
};

describe('mock services dashboard', () => {
  it('reproduces the distances of the real API response, sorted, within 20 miles', () => {
    const res = buildServicesDashboard(data, table, '232', '2', '2026-11-27', now);
    expect(res.map((c) => c.distance)).toEqual(['0.0', '10.2', '10.8', '12.9', '14.8', '16.2', '16.9', '17.8', '17.9', '19.4']);
    expect(res.find((c) => c.clinicId === '999')).toBeUndefined(); // out of radius
    expect(res[0]).toMatchObject({ clinicId: '232', name: 'Cedar Grove', coordinates: [-95.7328, 29.97038] });
    expect(Object.keys(res[0]).sort()).toEqual(
      ['address', 'certificationHours', 'clinicId', 'coordinates', 'distance', 'location', 'name', 'phoneNumber'].sort()
    );
  });

  it('resolves today, tomorrow and exact-date hours', () => {
    expect(lookupHours(table, '232', '2', '2026-11-27', now)).toEqual(['08:00 AM - 07:00 PM']);
    expect(lookupHours(table, '534', '2', '2026-11-28', now)).toEqual(['noon']);
    expect(lookupHours(table, '232', '2', '2026-11-30', now)).toEqual(['exact']);
    expect(lookupHours(table, '534', '2', '2026-11-27', now)).toEqual([]);
  });

  it('parses city/state for the clinic list', () => {
    expect(parseLocation('Cypress, TX, 77433')).toEqual({ city: 'Cypress', state: 'TX' });
  });

  it('serves /api/clinics in the real shape { id, name, city, state }', async () => {
    const res = await handleMockRequest(new URL('http://x/api/clinics'))!;
    const list = await res.json();
    expect(list).toContainEqual({ id: '2', name: 'Silver Lake', city: 'Northbrook', state: 'TX' });
    expect(Object.keys(list[0]).sort()).toEqual(['city', 'id', 'name', 'state']);
  });

  it('finds nearby clinics in the second region too', () => {
    const res = buildServicesDashboard(data, {}, '7', '2', '2026-11-27', now);
    expect(res[0].name).toBe('North Lakemont');
    expect(res.length).toBeGreaterThan(3);
    expect(res.every((c) => parseFloat(c.distance) <= 20)).toBe(true);
  });

  it('ignores unknown endpoints', () => {
    expect(handleMockRequest(new URL('http://x/api/unknown'))).toBeNull();
  });
});

describe('coordinate helpers', () => {
  it('accepts [lng, lat] arrays and rejects bad values', () => {
    expect(validateCoordinates([-95.7328, 29.97038])).toEqual([-95.7328, 29.97038]);
    expect(validateCoordinates(undefined)).toBeNull();
    expect(validateCoordinates([0, 0])).toBeNull();
    expect(validateCoordinates([29.9, -195])).toBeNull();
  });

  it('builds markers and highlights the selected clinic', () => {
    const res = buildServicesDashboard(data, table, '232', '2', '2026-11-27', now);
    const markers = buildMarkers(res, '232');
    expect(markers).toHaveLength(10);
    expect(markers.filter((m) => m.isSelected).map((m) => m.key)).toEqual(['232']);
  });
});
