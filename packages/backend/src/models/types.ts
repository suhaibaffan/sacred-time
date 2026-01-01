/**
 * Moon sighting status
 */
export type MoonSightingStatus = 'sighted' | 'not_sighted' | 'pending';

/**
 * Location coordinates
 */
export interface Location {
  latitude: number;
  longitude: number;
  name?: string;
}

/**
 * Witness information
 */
export interface Witness {
  name: string;
  email?: string;
  phone?: string;
  location: Location;
}

/**
 * Moon sighting report request
 */
export interface MoonSightingReportRequest {
  hijriYear: number;
  hijriMonth: number;
  status: MoonSightingStatus;
  location: Location;
  witness: Witness;
}

/**
 * Moon sighting report response
 */
export interface MoonSightingReportResponse {
  id: number;
  hijriYear: number;
  hijriMonth: number;
  status: MoonSightingStatus;
  location: Location;
  reportedAt: string;
  confirmedAt?: string;
  isConfirmed: boolean;
  witnessCount: number;
  witnesses: Array<{
    name: string;
    email?: string;
    phone?: string;
    reportedAt: string;
  }>;
}

/**
 * Get moon sighting query parameters
 */
export interface GetMoonSightingQuery {
  hijriYear?: number;
  hijriMonth?: number;
  latitude?: number;
  longitude?: number;
  radius?: number; // in kilometers
  confirmedOnly?: boolean;
}

