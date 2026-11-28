/**
 * Map component for displaying Azure Maps with interactive HTML markers and popups.
 *
 * @remarks
 * - Uses `react-azure-maps` for map rendering and marker management.
 * - Markers display popups with location details on hover.
 * - Marker color indicates selection state.
 * - Popup position is dynamically offset to avoid overlap and map edge issues.
 *
 * @param options - Azure Map configuration options.
 * @param markers - Array of marker objects, each representing a location with metadata.
 * @param dateSelected - Indicates whether to show today's or tomorrow's service hours.
 * @param controls - Optional array of map controls to display.
 * @param styleOptions - Optional map style configuration (e.g., show/hide logo).
 *
 * @returns React component rendering the Azure Map with markers and popups.
 */

import { AzureMapsProvider, AzureMap, IAzureMapOptions, AzureMapHtmlMarker, AzureMapPopup, ControlOptions } from 'react-azure-maps';

import React, { useState } from 'react';
import './Map.css';

interface MapStyleOptions {
  showLogo?: boolean;
}

export interface MapProps {
  options: IAzureMapOptions;
  markers?: Array<{
    position: [number, number];
    key: string | number;
    name: string;
    certificationHours: string[];
    address: string;
    location: string;
    phoneNumber: string;
    distance: string;
    isSelected?: boolean;
  }>;
  dateSelected: 'today' | 'tomorrow';
  controls?: Array<{ controlName: string; options?: ControlOptions }>;
  styleOptions?: MapStyleOptions;
}

const Map = ({ options, markers = [], dateSelected, controls, styleOptions }: MapProps) => {
  const [popupIdx, setPopupIdx] = useState<number | null>(null);

  // Calculates popup offset so popups don't overlap markers or go off map
  // If marker is near top of map, show popup below; otherwise, show above
  const getPopupOffset = (markerLat: number) => {
    // RECONSTRUCTED (lines 52-57 not in screenshots) — verify against original
    const center = options.center as [number, number] | undefined;
    const centerLat = center ? center[1] : 0;
    return markerLat > centerLat ? [0, 20] : [0, -40];
  };

  return (
    <div className="map">
      <AzureMapsProvider>
        <AzureMap options={options} controls={controls} styleOptions={styleOptions}>
          {/* Render each marker and its popup if hovered */}
          {markers.map((marker, idx) => (
            <React.Fragment key={marker.key}>
              {/* Marker color indicates selection */}
              <AzureMapHtmlMarker
                options={{
                  position: marker.position,
                  color: marker.isSelected ? 'var(--neu-orange-60)' : 'var(--neu-blue-60)',
                }}
                events={[
                  {
                    eventName: 'mouseenter', // Show popup on hover
                    callback: () => setPopupIdx(idx),
                  },
                  {
                    eventName: 'mouseleave', // Hide popup on mouse leave
                    callback: () => setPopupIdx(null),
                  },
                ]}
              />
              {/* Show popup for marker if hovered */}
              {popupIdx === idx && (
                <AzureMapPopup
                  isVisible={true}
                  options={{
                    position: marker.position,
                    closeButton: true,
                    pixelOffset: getPopupOffset(marker.position[1]),
                  }}
                  popupContent={
                    <div className="p-1 neu-text-caption">
                      {/* Popup content: name, selection, hours, address, phone */}
                      <div>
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
                    </div>
                  }
                />
              )}
            </React.Fragment>
          ))}
        </AzureMap>
      </AzureMapsProvider>
    </div>
  );
};

export default Map;
