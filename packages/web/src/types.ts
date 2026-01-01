import { Location } from '@sacred-time/core';

/**
 * Configuration for the web plugin
 */
export interface WebPluginConfig {
  /** Target element ID or selector where the calendar will be displayed */
  target?: string | HTMLElement;
  /** User's location (auto-detected if not provided) */
  location?: Location;
  /** Backend API URL for moon sighting reports */
  backendUrl?: string;
  /** Update interval in milliseconds (default: 60000 = 1 minute) */
  updateInterval?: number;
  /** Display format options */
  format?: {
    /** Show month name */
    showMonthName?: boolean;
    /** Show year */
    showYear?: boolean;
    /** Custom date format function */
    customFormat?: (date: { year: number; month: number; day: number }) => string;
  };
  /** CSS class prefix for styling */
  classPrefix?: string;
  /** Auto-detect location */
  autoDetectLocation?: boolean;
  /** Callback when date changes */
  onDateChange?: (date: { year: number; month: number; day: number }) => void;
  /** Callback when location is detected */
  onLocationDetected?: (location: Location) => void;
  /** Callback on error */
  onError?: (error: Error) => void;
}

/**
 * Internal config with all required fields
 */
export interface RequiredWebPluginConfig extends Omit<WebPluginConfig, 'onDateChange' | 'onLocationDetected' | 'onError'> {
  target: string | HTMLElement;
  updateInterval: number;
  format: {
    showMonthName: boolean;
    showYear: boolean;
    customFormat?: (date: { year: number; month: number; day: number }) => string;
  };
  classPrefix: string;
  autoDetectLocation: boolean;
  onDateChange: (date: { year: number; month: number; day: number }) => void;
  onLocationDetected: (location: Location) => void;
  onError: (error: Error) => void;
}

/**
 * Islamic date with display information
 */
export interface DisplayDate {
  year: number;
  month: number;
  day: number;
  monthName: string;
  formatted: string;
}

