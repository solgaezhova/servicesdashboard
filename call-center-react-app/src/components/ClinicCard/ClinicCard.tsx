/**
 * Displays information about a clinic, including its name, service hours, address, location, phone number, and distance.
 *
 * @param name - The name of the clinic.
 * @param serviceHours - An array of strings representing the clinic's service hours.
 * @param address - The address of the clinic.
 * @param location - The location details of the clinic.
 * @param phoneNumber - The contact phone number for the clinic.
 * @param distance - The distance to the clinic, displayed in the card header.
 *
 * @returns A styled card component presenting the clinic's details.
 */

import { NeuCard } from '@neutron/react';

interface ClinicCardProps {
  name: string;
  serviceHours: string[];
  dateSelected: 'today' | 'tomorrow';
  address: string;
  location: string;
  phoneNumber: string;
  distance: string;
  certificationName: string;
}

const ClinicCard = ({ name, serviceHours, dateSelected, address, location, phoneNumber, distance, certificationName }: ClinicCardProps) => (
  <NeuCard color="plain" kind="elevated" className="mb-3 position-relative">
    {/* Card header: clinic name and distance */}
    <NeuCard unit="header" className="d-flex flex-row justify-content-between">
      <div className="neu-display-5 neu-text-blue-80">{name}</div>
      <div className="neu-text-gray-70 text-end neu-text-body">{distance} away</div>
    </NeuCard>
    <NeuCard unit="content">
      {/* Service hours: show list or fallback message if none */}
      <div className="fw-bold">{certificationName} Service Hours</div>
      <div>{serviceHours.length > 0 ? serviceHours.join(', ') : `No service hours ${dateSelected === 'tomorrow' ? 'tomorrow' : 'today'}.`}</div>
      {/* Address, location, phone details */}
      <div className="mt-2">
        <div>
          <span className="fw-bold">Address:</span> {address}
        </div>
        <div>
          <span className="fw-bold">Location:</span> {location}
        </div>
        <div>
          <span className="fw-bold">Phone:</span> {phoneNumber}
        </div>
      </div>
    </NeuCard>
  </NeuCard>
);

export default ClinicCard;
