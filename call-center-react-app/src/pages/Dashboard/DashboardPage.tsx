// RECONSTRUCTED: lines 1-50 (imports + state) were not in the screenshots.
// Inferred from the setters/values used in lines 51-295 — verify names and types.
import { useEffect, useState } from 'react';
import { NeuFeedback, NeuGrid, NeuSpacing } from '@neutron/react';
import SearchForm from '@/components/SearchForm';
import SelectedClinicResults from '@/components/SelectedClinicResults';
import NearbyClinicsResults from '@/components/NearbyClinicsResults';
import type { Certification, DashboardClinic } from '@/models';
import { buildMarkers, formatDashboardDate, getOrFetchDashboardData, validateCoordinates } from '@/dashboardUtils';
import './DashboardPage.css';
import { APP_NAME } from '@/appConfig';

type DashboardCache = { [key: string]: { data: DashboardClinic[]; timestamp: number } };

const DashboardPage = () => {
  // Reference data
  const [certifications, setCertifications] = useState<{ id: string; name: string }[]>([]);
  const [clinics, setClinics] = useState<{ id: string; name: string; city: string; state: string }[]>([]);

  // Selection state
  const [selectedClinicId, setSelectedClinicId] = useState<string>('');
  const [selectedCertificationId, setSelectedCertificationId] = useState<string>('');
  const [dateSelected, setDateSelected] = useState<'today' | 'tomorrow'>('today');

  // View state
  const [showSelectedClinic, setShowSelectedClinic] = useState(false);
  const [showNearbyOptions, setShowNearbyOptions] = useState(false);
  const [showMap, setShowMap] = useState(false);

  // Dashboard data
  const [dashboardData, setDashboardData] = useState<DashboardClinic[]>([]);
  const [selectedClinicData, setSelectedClinicData] = useState<DashboardClinic | null>(null);
  const [nearbyClinicsData, setNearbyClinicsData] = useState<DashboardClinic[]>([]);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [dashboardDataCache, setDashboardDataCache] = useState<DashboardCache>({});

  // Fetch certifications (services) on the component mount
  useEffect(() => {
    fetch('/api/certifications')
      .then((res) => (res.ok ? res.text() : Promise.reject('Network error')))
      .then((text) => {
        const data = JSON.parse(text);
        const filtered = (data as Certification[])
          .filter((cert: Certification) => cert.isSkillsVisibility) // confirmed: CertificationDto.IsSkillsVisibility
          .sort((a: Certification, b: Certification) => a.name.localeCompare(b.name));
        const mapped = filtered.map((cert: Certification) => ({
          id: cert.id.toString(),
          name:
            cert.name === 'DOTExaminer'
              ? 'DOT'
              : cert.name === 'Qual Mask Fit'
                ? 'Qual Fit'
                : cert.name === 'Quant Mask Fit'
                  ? 'Quant Fit'
                  : cert.name,
        }));
        setCertifications(mapped);
      })
      .catch((error: unknown) => console.error('Failed to load certifications:', error));
  }, []);

  // Fetch clinics on the component mount
  useEffect(() => {
    fetch('/api/clinics')
      .then((res) => (res.ok ? res.text() : Promise.reject('Network error')))
      .then((text) => {
        const data = JSON.parse(text);
        const mapped = data.map((c: { id: string; name: string; city: string; state: string }) => ({
          id: c.id,
          name: `${c.name} (${c.city}, ${c.state})`,
          city: c.city,
          state: c.state,
        }));
        setClinics(mapped);
      })
      .catch((error: unknown) => console.error('Failed to load clinics:', error));
  }, []);

  // Reset cache when clinic/service changes
  useEffect(() => {
    setDashboardDataCache({});
  }, [selectedClinicId, selectedCertificationId]);

  // Only allow map if selected clinic has valid coordinates
  const mapCenter = validateCoordinates(selectedClinicData?.coordinates);

  /**
   * Reusable dashboard data fetcher.Fetches dashboard data for a given clinic, certification, and date.
   * - Checks cache for existing, non-expired data before making an API call.
   * - If cache is valid, loads data from cache; otherwise, fetches from API and updates cache.
   * - Updates dashboard, selected clinic, and nearby clinics state based on results.
   * - Handles loading and error states for UI feedback.
   */
  const fetchDashboardData = (clinicId: string, certificationId: string, date: 'today' | 'tomorrow') => {
    // Set loading state and clear previous errors
    setDashboardLoading(true);
    setDashboardError(null);

    // Format date for API and build cache key
    const dateStr = formatDashboardDate(date);
    const cacheKey = `${clinicId}-${certificationId}-${date}`;
    const CACHE_EXPIRATION_MS = 5 * 60 * 1000; // 5 minutes

    // Use utility to get cached data or fetch new data if cache is missing/expired
    getOrFetchDashboardData({
      cache: dashboardDataCache,
      cacheKey,
      expirationMs: CACHE_EXPIRATION_MS,
      // API fetch function: called only if cache is missing/expired
      fetchFn: async () => {
        const res = await fetch(`/api/servicesdashboard?certId=${certificationId}&clinicId=${clinicId}&date=${dateStr}`);
        if (!res.ok) throw new Error('Network error');
        const json = await res.json();
        return json;
      },
      // State setter for cache: updates dashboardDataCache atomically
      setCache: (
        cb: (prev: { [key: string]: { data: DashboardClinic[]; timestamp: number } }) => {
          [key: string]: { data: DashboardClinic[]; timestamp: number };
        }
      ) => {
        setDashboardDataCache((prev: { [key: string]: { data: DashboardClinic[]; timestamp: number } }) => {
          const updated = cb(prev);
          return updated;
        });
      },
    })
      .then(({ data }: { data: DashboardClinic[] }) => {
        // Update dashboard data state
        setDashboardData(data);

        // Find the selected clinic (distance === '0.0') and update state
        const selected = data.find((c: DashboardClinic) => c.distance === '0.0');
        setSelectedClinicData(selected || null);

        // Filter and set nearby clinics (distance !== '0.0' and has service hours)
        setNearbyClinicsData(
          data.filter((c: DashboardClinic) => c.distance !== '0.0' && Array.isArray(c.certificationHours) && c.certificationHours.length > 0)
        );

        // Clear loading and error states
        setDashboardLoading(false);
        setDashboardError(null);
      })
      .catch((error: unknown) => {
        // On error, clear all dashboard data and set error message for UI
        setDashboardData([]);
        setSelectedClinicData(null);
        setNearbyClinicsData([]);
        setDashboardLoading(false);
        setDashboardError('Unable to load dashboard data. Please try again later.');
        console.error('[CACHE] Failed to load dashboard data:', error);
      });
  };

  // SearchForm handler
  const handleSearch = (clinicId: string, certificationId: string) => {
    setSelectedClinicId(clinicId);
    setSelectedCertificationId(certificationId);
    setDateSelected('today');
    setShowSelectedClinic(true);
    setShowMap(false);
    fetchDashboardData(clinicId, certificationId, 'today');
  };

  // Date change handler for SelectedClinicResults
  const handleDateChange = (newDate: 'today' | 'tomorrow') => {
    setDateSelected(newDate);
    setShowMap(false); // Reset map view to list when date changes
    if (selectedClinicId && selectedCertificationId) {
      fetchDashboardData(selectedClinicId, selectedCertificationId, newDate);
    }
  };

  // SelectedClinicResults props
  const selectedCertification = certifications.find((cert) => cert.id === selectedCertificationId);
  const selectedClinicResultsProps = {
    certificationName: selectedCertification ? selectedCertification.name : '',
    clinicName: selectedClinicData?.name ?? '',
    selectedClinicHours: Array.isArray(selectedClinicData?.certificationHours) ? selectedClinicData.certificationHours : [],
    dateSelected,
    setDateSelected: handleDateChange,
    showNearby: showNearbyOptions,
    setShowNearby: (val: boolean) => {
      setShowNearbyOptions(val);
      if (!val) setShowMap(false);
    },
  };

  // SearchForm props
  const searchFormProps = {
    certifications,
    clinics,
    selectedClinicId, // RECONSTRUCTED (lines 209-210)
    selectedCertificationId,
    onSearch: handleSearch,
    onSelectionChange: (clinicId: string, certificationId: string) => {
      setSelectedClinicId(clinicId);
      setSelectedCertificationId(certificationId);
      setShowSelectedClinic(false);
      setShowNearbyOptions(false);
      setShowMap(false);
      setDashboardError(null);
      setDashboardLoading(false);
    },
  };

  // Render
  return (
    <div className="mt-2 mt-xxl-6">
      <NeuSpacing kind="standard" size="sm" className="text-center">
        <h1 className="mt-1 px-3 neu-display-2 neu-text-blue-80">{APP_NAME}</h1>
        <h2 className="mt-1 px-3 neu-display-6 neu-text-gray-70">Select a clinic and service to find qualified staff and their available hours</h2>
        <div className="neu-display-5 neu-text-blue-70 mt-xxl-1">{new Date().toLocaleDateString('en-US')}</div>
      </NeuSpacing>
      {/*
        Main dashboard grid layout:
        - SearchForm and SelectedClinicResults are rendered in the left or center column based on the showNearbyOptions state.
        - NearbyClinicsResults is rendered in the right column only when showNearbyOptions is true.
      */}
      <NeuGrid unit="container" fluid={showMap} className="mt-2 mt-xxl-2">
        <NeuGrid unit="row" gutter="standard" gutterY={true}>
          {/*
            Left/center column:
            - Always contains SearchForm.
            - If showNearbyOptions is true, column is left-aligned (order-1).
            - Otherwise, column is centered (mx-auto).
            - Results/spinner/error messages are rendered below the form.
          */}
          <NeuGrid unit="column" col={12} colLg={6} className={showNearbyOptions ? 'order-1' : 'mx-auto'}>
            <div className={showMap ? 'dashboard-container' : undefined}>
              <SearchForm {...searchFormProps} />
              {showSelectedClinic &&
                (dashboardLoading ? (
                  <NeuFeedback color="blue" kind="spinner" label="Fetching service hours" size="default" text="Please wait..." className="mt-5" />
                ) : selectedClinicData ? (
                  <SelectedClinicResults {...selectedClinicResultsProps} />
                ) : dashboardData.length > 0 ? (
                  <div className="neu-text-body neu-text-gray-60 mt-3">No matching clinic found. Please try again later.</div>
                ) : dashboardError ? (
                  <div className="neu-text-body neu-text-red-60 mt-5 text-center">{dashboardError}</div>
                ) : (
                  <div className="neu-text-body neu-text-gray-60 mt-5 text-center">No results found for your selection. Please try again.</div>
                ))}
            </div>
          </NeuGrid>
          {/*
            Right column:
            - Only rendered when showNearbyOptions is true.
            - Displays NearbyClinicsResults or a loading spinner.
            - Map and markers are passed as props for map display.
          */}
          {showNearbyOptions && (
            <NeuGrid unit="column" col={12} colLg={6} className="order-2">
              {dashboardLoading ? (
                <NeuFeedback color="blue" kind="spinner" label="Fetching nearby options" size="default" text="Please wait..." className="mt-5" />
              ) : (
                <NearbyClinicsResults
                  nearbyClinicsData={nearbyClinicsData}
                  certificationName={selectedCertification ? selectedCertification.name : ''}
                  dateSelected={dateSelected}
                  showMap={showMap && !!mapCenter}
                  setShowMap={mapCenter ? setShowMap : () => {}}
                  getClinicHours={(clinic: DashboardClinic) => (Array.isArray(clinic.certificationHours) ? clinic.certificationHours : [])}
                  mapCenter={mapCenter as [number, number]}
                  markers={buildMarkers(
                    [selectedClinicData, ...nearbyClinicsData].filter((c): c is DashboardClinic => c !== null && c !== undefined),
                    selectedClinicId
                  )}
                />
              )}
            </NeuGrid>
          )}
        </NeuGrid>
      </NeuGrid>
    </div>
  );
};

export default DashboardPage;
