/**
 * Key-free map for local/mock mode: same props and behavior as Map.tsx (Azure Maps),
 * rendered with Leaflet + OpenStreetMap tiles.
 *
 * - Orange marker = selected clinic, blue = nearby clinics (same colors as the Azure version).
 * - Popup with name, distance, hours, address and phone opens on hover, or on tap on touch devices.
 * - The view fits all markers; falls back to options.center / options.zoom.
 *
 * Basemap: OpenStreetMap standard tiles by default (no API key). Fine for development and demos;
 * heavy traffic must use another provider (OSM tile usage policy). Override with VITE_MAP_TILE_URL and
 * VITE_MAP_TILE_ATTRIBUTION, e.g. a Stadia/MapTiler/Esri URL that includes your own key.
 */
import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { MapProps } from './Map';
import './Map.css';

type MarkerData = NonNullable<MapProps['markers']>[number];

const TILE_URL = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION =
  import.meta.env.VITE_MAP_TILE_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const IS_DEFAULT_TILES = !import.meta.env.VITE_MAP_TILE_URL;

const pinIcon = (selected: boolean) =>
  L.divIcon({
    className: 'osm-pin',
    html: `<svg width="30" height="40" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 0C6.7 0 0 6.7 0 15c0 11.2 15 25 15 25s15-13.8 15-25C30 6.7 23.3 0 15 0Z" fill="var(${
      selected ? '--neu-orange-60' : '--neu-blue-60'
    })"/><circle cx="15" cy="15" r="6" fill="#fff"/></svg>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -36],
  });

/** Fits the map to all markers whenever they change. */
const FitBounds = ({ points }: { points: [number, number][] }) => {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points, { padding: [40, 40] });
  }, [map, points]);
  return null;
};

const PopupContent = ({ marker, dateSelected }: { marker: MarkerData; dateSelected: MapProps['dateSelected'] }) => (
  <div className="p-1 neu-text-caption">
    <div className="d-flex flex-wrap align-items-center">
      <span className={`neu-display-6 me-1 ${marker.isSelected ? 'neu-text-orange-60' : 'neu-text-blue-80'}`}>{marker.name}</span>
      <span className="neu-text-gray-70">{marker.isSelected ? '(selected)' : `(${marker.distance} miles)`}</span>
    </div>
    <div className="fw-bold my-1">
      {marker.certificationHours && marker.certificationHours.length > 0
        ? marker.certificationHours.join(', ')
        : `No service hours ${dateSelected === 'tomorrow' ? 'tomorrow' : 'today'}.`}
    </div>
    <div className="mt-2">
      <div className="mb-1">
        {marker.address}, {marker.location}
      </div>
      <div>{marker.phoneNumber}</div>
    </div>
  </div>
);

// Hover-to-open only where the device really hovers; touch devices use Leaflet's tap-to-open.
const canHover = typeof window !== 'undefined' && window.matchMedia?.('(hover: hover)').matches;
const hoverHandlers: L.LeafletEventHandlerFnMap = canHover
  ? { mouseover: (e) => e.target.openPopup(), mouseout: (e) => e.target.closePopup() }
  : {};

const OpenStreetMap = ({ options, markers = [], dateSelected }: MapProps) => {
  // Markers and options.center use Azure's [lng, lat]; Leaflet wants [lat, lng].
  const points = useMemo(() => markers.map((m) => [m.position[1], m.position[0]] as [number, number]), [markers]);
  const center = (options.center as [number, number] | undefined) ?? markers[0]?.position;
  const zoom = (options.zoom as number | undefined) ?? 9;
  if (!center) return null;

  return (
    <div className="map">
      <MapContainer center={[center[1], center[0]]} zoom={zoom} scrollWheelZoom zoomControl={false} className="osm-map">
        {/* Same position as the Azure version's ZoomControl ('top-right') */}
        <ZoomControl position="topright" />
        <TileLayer
          attribution={TILE_ATTRIBUTION}
          url={TILE_URL}
          maxZoom={19}
          // Muted colors on the default OSM tiles, closer to the Azure Maps road style
          className={IS_DEFAULT_TILES ? 'osm-tiles--muted' : undefined}
        />
        <FitBounds points={points} />
        {markers.map((marker, idx) => (
          <Marker
            key={marker.key}
            position={points[idx]}
            icon={pinIcon(!!marker.isSelected)}
            title={marker.name}
            alt={marker.name}
            zIndexOffset={marker.isSelected ? 1000 : 0}
            eventHandlers={hoverHandlers}
          >
            <Popup closeButton maxWidth={250} autoPan autoPanPaddingTopLeft={[16, 96]} autoPanPaddingBottomRight={[16, 24]}>
              <PopupContent marker={marker} dateSelected={dateSelected} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default OpenStreetMap;
