/**
 * Displays a list of nearby clinics offering a specific certification service, either as a list or on a map.
 *
 * @param nearbyClinics - Array of nearby clinic objects containing clinic details.
 * @param certificationName - Name of the certification service being searched for.
 * @param dateSelected - The selected date for certification hours ('today' or 'tomorrow').
 * @param showMap - Boolean indicating whether to show the map view or the list view.
 * @param setShowMap - Function to toggle between map and list views.
 * @param getClinicHours - Function to retrieve the service hours for a given clinic.
 * @param mapCenter - Coordinates [latitude, longitude] for the center of the map.
 * @param markers - Optional array of marker objects for displaying clinics on the map.
 *
 * * Azure Maps:
 * - Uses `react-azure-maps` and `azure-maps-control` for map rendering.
 * - Authenticates with Azure Maps using a client ID and a token fetched from `/api/azure-maps-token`.
 * - Token is cached and reused until near expiration for performance.
 * - Markers are filtered for valid [lng, lat] positions before rendering.
 * - Map controls and style options are configured for usability and branding.
 *
 * @returns React component rendering either a list of clinics or a map with clinic markers.
 */

import { NeuButton } from '@neutron/react';
import ClinicCard from '../ClinicCard';
import Map from '../Map';
import OpenStreetMap from '../Map/OpenStreetMap';
import './NearbyClinicsResults.css';
import 'azure-maps-control/dist/atlas.min.css';
import { IAzureMapOptions, AuthenticationType, ControlOptions } from 'react-azure-maps';
import type { DashboardClinic, Marker } from '@/models';

let cachedToken: string | null = null;
let tokenExpiresAt: number = 0;

function NearbyClinicsResults({
  nearbyClinicsData,
  certificationName,
  dateSelected,
  showMap,
  setShowMap,
  getClinicHours,
  mapCenter,
  markers = [],
}: {
  nearbyClinicsData: DashboardClinic[];
  certificationName: string;
  dateSelected: 'today' | 'tomorrow';
  showMap: boolean;
  setShowMap: (b: boolean) => void;
  getClinicHours: (clinic: DashboardClinic) => string[];
  mapCenter: [number, number];
  markers?: Marker[];
}) {
  // Azure Maps options with token authentication
  // Token is cached in-memory and reused until near expiration for performance
  // Mock mode: there is no /api/azure-maps-token without the backend, so allow a subscription key instead.
  const mockMapsKey = import.meta.env.VITE_USE_MOCKS === 'true' ? import.meta.env.VITE_AZURE_MAPS_KEY : undefined;
  // Mock mode without an Azure key: render the key-free OpenStreetMap version (same props).
  const MapView = import.meta.env.VITE_USE_MOCKS === 'true' && !mockMapsKey ? OpenStreetMap : Map;
  const mapOptions: IAzureMapOptions = {
    authOptions: mockMapsKey
      ? { authType: AuthenticationType.subscriptionKey, subscriptionKey: mockMapsKey }
      : {
          authType: AuthenticationType.anonymous,
          clientId: '6ff7b9b2-38ad-46e2-b5e0-b7e45127de05', // VERIFY: transcribed from a photo
          getToken: async (resolve: (token: string, expiresIn: number) => void, reject: (error: Error) => void) => {
            const now = Date.now() / 1000; // seconds
            if (cachedToken && tokenExpiresAt > now + 60) {
              // 60s buffer
              resolve(cachedToken, tokenExpiresAt - now);
              return;
            }
            try {
              const res = await fetch('/api/azure-maps-token', { credentials: 'include' });
              if (!res.ok) throw new Error(`Token endpoint failed: ${res.status}`);
              const { token, expiresIn } = await res.json();
              cachedToken = token;
              tokenExpiresAt = now + (expiresIn ?? 3600);
              resolve(token, Math.max(0, (expiresIn ?? 3600) - 60));
            } catch (err) {
              reject(err as Error);
            }
          },
        },
    center: mapCenter,
    zoom: 9,
  };

  return (
    <div className="mt-0 mb-3">
      <div className="d-flex flex-row justify-content-between align-items-center">
        {/* Dynamic date display for header: shows formatted date for today/tomorrow */}
        <h3 className="neu-display-6 fw-medium neu-text-blue-80 ps-1">
          Nearby Clinics {dateSelected} (
          {(() => {
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(today.getDate() + 1);
            const dateObj = dateSelected === 'tomorrow' ? tomorrow : today;
            return `${dateObj.getMonth() + 1}/${dateObj.getDate()}/${dateObj.getFullYear()}`;
          })()}
          )
        </h3>
        {/* Toggle button to switch between map and list views */}
        {nearbyClinicsData.length > 0 && (
          <NeuButton kind="tertiary" color="blue" icon={showMap ? 'list' : 'map'} iconPosition="start" onNeuClick={() => setShowMap(!showMap)}>
            <span className="d-none d-sm-inline">{showMap ? 'Back to List' : 'View on Map'}</span>
            <span className="d-inline d-sm-none">{showMap ? 'List' : 'Map'}</span>
          </NeuButton>
        )}
      </div>
      {nearbyClinicsData.length > 0 ? (
        <>
          {showMap ? (
            <MapView
              options={mapOptions}
              // Only pass valid markers with [lng, lat] positions
              markers={
                Array.isArray(markers)
                  ? markers.filter(
                      (m) =>
                        Array.isArray(m.position) && m.position.length === 2 && typeof m.position[0] === 'number' && typeof m.position[1] === 'number'
                    )
                  : []
              }
              dateSelected={dateSelected}
              controls={[
                {
                  controlName: 'ZoomControl',
                  options: { position: 'top-right' } as ControlOptions,
                },
              ]}
              styleOptions={{
                showLogo: false,
              }}
            />
          ) : (
            // Sort clinics by distance before rendering cards
            nearbyClinicsData
              .sort((a: DashboardClinic, b: DashboardClinic) => {
                const distA = parseFloat(a.distance);
                const distB = parseFloat(b.distance);
                return distA - distB;
              })
              .map((clinic: DashboardClinic, idx: number) => (
                <ClinicCard
                  key={clinic.clinicId || idx}
                  name={clinic.name}
                  serviceHours={getClinicHours(clinic)}
                  dateSelected={dateSelected}
                  address={clinic.address || ''}
                  location={clinic.location || ''}
                  phoneNumber={clinic.phoneNumber || ''}
                  distance={clinic.distance}
                  certificationName={certificationName}
                />
              ))
          )}
        </>
      ) : (
        <div>
          {!mapCenter ? (
            <div className="neu-bg-red-10 neu-text-red-70 fw-medium p-3 mb-3 text-center rounded">Unable to show nearby options</div>
          ) : (
            <div className="neu-bg-orange-10 fw-medium p-3 mb-3 text-center rounded">
              No nearby clinics offering {certificationName} service {dateSelected === 'tomorrow' ? 'tomorrow' : 'today'}.<br />
              {/* RECONSTRUCTED: lines 160-168 not in screenshots — there may be a second line of text here */}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NearbyClinicsResults;
