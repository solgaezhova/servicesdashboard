/**
 * SearchForm component for selecting a clinic and a certification/service.
 *
 * @remarks
 * - Displays a searchable clinic input field and a certification dropdown.
 * - Filters clinics by name when at least 3 characters are entered.
 * - Highlights matching text in clinic search results.
 * - Requires both clinic and certification to be selected before enabling the search button.
 * - Calls `onSearch` callback with selected clinic and certification IDs when the search button is clicked.
 *
 * @param props - {@link SearchFormProps}
 * @param props.certifications - Array of available certifications/services.
 * @param props.clinics - Array of available clinics.
 * @param props.selectedClinicId - Optional, pre-selected clinic ID.
 * @param props.selectedCertificationId - Optional, pre-selected certification ID.
 * @param props.onSearch - Callback invoked with selected clinic and certification IDs.
 * @param props.onSelectionChange - Callback invoked when either clinic or certification selection changes.
 *
 * @returns The rendered search form UI.
 */

import { useState } from 'react';
import { escapeRegExp } from '@/dashboardUtils';
import { NeuButton, NeuGrid, NeuSelect, NeuSearch } from '@neutron/react';
import './SearchForm.css';

type SearchFormProps = {
  certifications: { id: string; name: string }[];
  clinics: { id: string; name: string }[];
  selectedClinicId?: string;
  selectedCertificationId?: string;
  onSearch: (clinicId: string, certificationId: string) => void;
  onSelectionChange: (clinicId: string, certificationId: string) => void;
};

function SearchForm({ onSearch, onSelectionChange, certifications, clinics, selectedClinicId = '', selectedCertificationId = '' }: SearchFormProps) {
  // Derive initial input from selectedClinicId and clinics
  const initialClinicName = clinics.find((c) => c.id === selectedClinicId)?.name || '';
  const [clinicInput, setClinicInput] = useState(initialClinicName);

  // Normalize functions: strips city/state from clinic name for search matching
  const normalizeClinicName = (str: string) => str.split(' (')[0].toLowerCase().trim();
  const normalizeInput = (str: string) => str.split(' (')[0].toLowerCase().trim();

  // Filter clinics for dropdown:
  // - Only show dropdown if input is at least 3 char
  // - Uses normalized names for partial matching
  const inputTrimmed = clinicInput.trim().toLowerCase();
  const exactMatch = clinics.some((c) => c.name.toLowerCase() === inputTrimmed);
  const filteredClinics =
    clinicInput.length >= 3 && !exactMatch ? clinics.filter((c) => normalizeClinicName(c.name).includes(normalizeInput(clinicInput))) : [];

  // Handles selection from dropdown: updates input and notifies parent
  const handleClinicSelect = (clinic: { id: string; name: string }) => {
    setClinicInput(clinic.name);
    onSelectionChange(clinic.id, selectedCertificationId);
  };

  // When a certification is selected
  const handleCertificationSelect = (certId: string) => {
    onSelectionChange(selectedClinicId, certId);
  };

  return (
    <NeuGrid unit="container" fluid={false} className="mt-1 mt-xxl-3">
      <NeuGrid unit="row">
        <NeuGrid unit="column" col={12} className="mx-auto">
          <NeuSearch
            label="Find a clinic by name"
            labelHidden={false}
            color="blue"
            dropdown={true}
            required={true}
            value={clinicInput}
            invalid="Please make a selection"
            autocomplete="off"
            onNeuChange={(e) => {
              setClinicInput(e.detail.value);
              // If the user clears the input, also clear the selection
              if (e.detail.value === '') {
                onSelectionChange('', selectedCertificationId);
              }
            }}
            tip="Type at least 3 characters of the clinic name"
          >
            <div className="neu-update-display">{/* VERIFY: class name hard to read in photo */}
              {/* Show 'No clinics found' if no matches and input is long enough */}
              {filteredClinics.length === 0 && clinicInput.length >= 3 && !exactMatch && (
                <div className="neu-text-body neu-text-gray-60 p-1">No clinics found</div>
              )}
              {/* Render filtered clinics as dropdown options, highlight matching text */}
              {filteredClinics.map((clinic) => {
                // Highlight matching part in clinic name using regex
                const search = clinicInput.trim();
                if (!search) return null;
                // Escape user input for regex
                const safeSearch = escapeRegExp(search);
                const regex = new RegExp(`(${safeSearch})`, 'gi');
                const parts = clinic.name.split(regex);
                return (
                  <a
                    key={clinic.id}
                    className="neu-text-body p-1 d-block"
                    onClick={(e) => {
                      e.preventDefault();
                      handleClinicSelect(clinic);
                    }}
                    // RECONSTRUCTED: lines 108-110 not in screenshots
                    href="#"
                    role="option"
                  >
                    {parts.map((part, idx) =>
                      regex.test(part) ? (
                        <span key={idx} className="neu-bg-blue-10">
                          {part}
                        </span>
                      ) : (
                        <span key={idx}>{part}</span>
                      )
                    )}
                  </a>
                );
              })}
            </div>
          </NeuSearch>

          <NeuSelect
            className="mt-4"
            label="Select a service"
            filter={true}
            kind="single"
            value={selectedCertificationId}
            invalid="Please make a selection"
            required={true}
            onNeuChange={(e) => {
              handleCertificationSelect(e.detail.value);
            }}
          >
            {certifications.map((cert) => (
              <NeuSelect unit="option" key={cert.id} value={cert.id}>
                {cert.name}
              </NeuSelect>
            ))}
          </NeuSelect>

          <NeuGrid unit="row" className="mt-4 mt-xxl-6">
            <NeuGrid unit="column" col={12}>
              <NeuButton
                className="w-100"
                kind="primary"
                disabled={!selectedClinicId || !selectedCertificationId}
                onNeuClick={() => {
                  onSearch(selectedClinicId, selectedCertificationId);
                }}
              >
                Search
              </NeuButton>
            </NeuGrid>
          </NeuGrid>
        </NeuGrid>
      </NeuGrid>
    </NeuGrid>
  );
}

export default SearchForm;
