/**
 * Islamic calendar date representation
 */
export interface IslamicDate {
  year: number;
  month: number;
  day: number;
}

/**
 * Moon sighting status
 */
export enum MoonSightingStatus {
  SIGHTED = 'sighted',
  NOT_SIGHTED = 'not_sighted',
  PENDING = 'pending'
}

/**
 * Location coordinates for sunset/moon calculations
 */
export interface Location {
  latitude: number;
  longitude: number;
}

/**
 * Moon sighting report
 */
export interface MoonSightingReport {
  date: Date;
  status: MoonSightingStatus;
  location?: Location;
  reportedAt?: Date;
}

/**
 * Calendar configuration
 */
export interface CalendarConfig {
  location: Location;
  timezone?: string;
  moonSightingMethod?: 'local' | 'global' | 'hybrid';
  backendUrl?: string; // Optional backend API URL for moon sighting reports
}

