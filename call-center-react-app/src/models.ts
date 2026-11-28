// Shapes confirmed from a real /api/servicesdashboard response, except Certification and Marker.

/** Raw item from /api/certifications (CertificationDto: Id, Name, IsSkillsVisibility). */
export interface Certification {
  id: number | string;
  name: string;
  isSkillsVisibility: boolean;
}

/** [longitude, latitude] — the order Azure Maps expects. */
export type Coordinates = [number, number];

/** Item from /api/servicesdashboard. The selected clinic has distance '0.0'. */
export interface DashboardClinic {
  clinicId: string;
  name: string;
  address: string;
  location: string; // "City, ST, ZIP"
  phoneNumber: string;
  distance: string; // miles, one decimal, e.g. "10.8"
  coordinates: Coordinates;
  certificationHours: string[];
}

export interface Marker {
  position: Coordinates;
  key: string | number;
  name: string;
  certificationHours: string[];
  address: string;
  location: string;
  phoneNumber: string;
  distance: string;
  isSelected?: boolean;
}
