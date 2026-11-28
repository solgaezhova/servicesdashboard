import { NeuButton, NeuSpacing, NeuGrid } from '@neutron/react';

function SelectedClinicResults({
  certificationName,
  clinicName,
  selectedClinicHours,
  dateSelected,
  setDateSelected,
  showNearby,
  setShowNearby,
}: {
  certificationName: string;
  clinicName: string;
  selectedClinicHours: string[];
  dateSelected: 'today' | 'tomorrow';
  setDateSelected: (d: 'today' | 'tomorrow') => void;
  showNearby: boolean;
  setShowNearby: (b: boolean) => void;
}) {
  // Toggle button for showing/hiding nearby clinic options
  let nearbyToggleButton;
  if (!showNearby) {
    nearbyToggleButton = (
      <NeuButton color="blue" kind="primary" onNeuClick={() => setShowNearby(true)}>
        <span className="d-inline d-xxl-none">Show Options</span>
        <span className="d-none d-xxl-inline">Show Nearby Options</span>
      </NeuButton>
    );
  } else {
    nearbyToggleButton = (
      <NeuButton color="blue" kind="tertiary" onNeuClick={() => setShowNearby(false)}>
        <span className="d-inline d-xxl-none">Hide Options</span>
        <span className="d-none d-xxl-inline">Hide Nearby Options</span>
      </NeuButton>
    );
  }

  // Conditional content: show message if no staff, otherwise show available hours
  let resultsContent;
  if (!selectedClinicHours || selectedClinicHours.length === 0) {
    resultsContent = (
      <div className="neu-bg-orange-10 neu-text-body fw-medium p-3 mb-xlg-2 text-center rounded">
        No staff available for {certificationName} service in {clinicName} clinic {dateSelected === 'tomorrow' ? 'tomorrow' : 'today'}.
      </div>
    );
  } else {
    resultsContent = (
      <div className="text-center mt-1">
        <div className="neu-bg-blue-10 p-3 mb-xxl-4 rounded">
          <div className="fw-bold">
            {certificationName} service hours in {clinicName} {dateSelected === 'tomorrow' ? 'tomorrow' : 'today'}
          </div>
          {/* List available staff hours for the selected clinic/service/date */}
          {selectedClinicHours.map((hours: string, idx: number) => (
            <div key={idx}>{hours}</div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <NeuGrid unit="container" fluid={false} className="my-3 my-xxl-4">
      <NeuSpacing kind="standard" size="md" className="pt-xl-3 my-xxl-4">
        {resultsContent}
        {/* Controls: switch date and toggle nearby options */}
        <div className="mt-3 mt-xxl-4 d-flex flex-row justify-content-between align-items-center">
          {/* Button to switch between today/tomorrow for staff hours */}
          <NeuButton color="blue" kind="secondary" onNeuClick={() => setDateSelected(dateSelected === 'today' ? 'tomorrow' : 'today')}>
            <span>{dateSelected === 'tomorrow' ? 'View Today' : 'Check Tomorrow'}</span>
          </NeuButton>
          {/* Button to show/hide nearby clinics */}
          {nearbyToggleButton && <div className="ms-3">{nearbyToggleButton}</div>}
        </div>
      </NeuSpacing>
    </NeuGrid>
  );
}

export default SelectedClinicResults;
