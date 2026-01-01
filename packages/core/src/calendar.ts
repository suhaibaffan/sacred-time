import { IslamicDate, MoonSightingStatus, MoonSightingReport, Location, CalendarConfig } from './types';
import { gregorianToHijri, hijriToGregorian, getDaysInHijriMonth } from './utils/hijri';
import { getSunset, isAfterSunset } from './utils/astronomical';

/**
 * Islamic Calendar class
 * Handles date calculations based on sunset and moon sighting
 */
export class IslamicCalendar {
  private config: CalendarConfig;
  private moonSightings: Map<string, MoonSightingReport> = new Map();

  constructor(config: CalendarConfig) {
    this.config = config;
  }

  /**
   * Get current Islamic date based on sunset
   * The date changes at sunset, not midnight
   * Optionally fetches moon sighting from backend if configured
   */
  async getCurrentDateAsync(): Promise<IslamicDate> {
    const now = new Date();
    const location = this.config.location;
    
    // Check if we're after sunset today
    const dateToUse = isAfterSunset(now, location) 
      ? now 
      : new Date(now.getTime() - 24 * 60 * 60 * 1000); // Use yesterday if before sunset
    
    let hijriDate = gregorianToHijri(dateToUse);
    
    // Try to fetch from backend if configured
    if (this.config.backendUrl) {
      try {
        await this.fetchMoonSightingFromBackend(hijriDate.year, hijriDate.month);
      } catch (error) {
        // Silently fail and use local data
        console.warn('Failed to fetch moon sighting from backend, using local data:', error);
      }
    }
    
    // Apply moon sighting adjustments if available
    hijriDate = this.applyMoonSightingAdjustments(hijriDate, dateToUse);
    
    return hijriDate;
  }

  /**
   * Get current Islamic date based on sunset (synchronous version)
   * The date changes at sunset, not midnight
   */
  getCurrentDate(): IslamicDate {
    const now = new Date();
    const location = this.config.location;
    
    // Check if we're after sunset today
    const dateToUse = isAfterSunset(now, location) 
      ? now 
      : new Date(now.getTime() - 24 * 60 * 60 * 1000); // Use yesterday if before sunset
    
    let hijriDate = gregorianToHijri(dateToUse);
    
    // Apply moon sighting adjustments if available
    hijriDate = this.applyMoonSightingAdjustments(hijriDate, dateToUse);
    
    return hijriDate;
  }

  /**
   * Get Islamic date for a specific Gregorian date
   */
  getDateFor(gregorianDate: Date): IslamicDate {
    const location = this.config.location;
    
    // Determine which Gregorian day to use based on sunset
    const sunset = getSunset(gregorianDate, location);
    const dateToUse = gregorianDate >= sunset 
      ? gregorianDate 
      : new Date(gregorianDate.getTime() - 24 * 60 * 60 * 1000);
    
    let hijriDate = gregorianToHijri(dateToUse);
    
    // Apply moon sighting adjustments
    hijriDate = this.applyMoonSightingAdjustments(hijriDate, dateToUse);
    
    return hijriDate;
  }

  /**
   * Report moon sighting for a specific date
   * This affects the last day of the month
   */
  reportMoonSighting(
    hijriYear: number,
    hijriMonth: number,
    status: MoonSightingStatus,
    location?: Location,
    reportedAt?: Date
  ): void {
    const key = `${hijriYear}-${hijriMonth}`;
    const report: MoonSightingReport = {
      date: hijriToGregorian(hijriYear, hijriMonth, 1),
      status,
      location: location || this.config.location,
      reportedAt: reportedAt || new Date()
    };
    
    this.moonSightings.set(key, report);
  }

  /**
   * Get moon sighting report for a specific month
   */
  getMoonSightingReport(hijriYear: number, hijriMonth: number): MoonSightingReport | undefined {
    const key = `${hijriYear}-${hijriMonth}`;
    return this.moonSightings.get(key);
  }

  /**
   * Fetch confirmed moon sighting from backend API
   * Requires backendUrl to be configured
   */
  async fetchMoonSightingFromBackend(
    hijriYear: number,
    hijriMonth: number
  ): Promise<MoonSightingReport | null> {
    const backendUrl = this.config.backendUrl;
    if (!backendUrl) {
      throw new Error('Backend URL not configured. Set backendUrl in CalendarConfig.');
    }

    try {
      const response = await fetch(
        `${backendUrl}/api/moon-sighting/confirmed/${hijriYear}/${hijriMonth}`
      );

      if (!response.ok) {
        if (response.status === 404) {
          return null; // No confirmed sighting found
        }
        throw new Error(`Backend API error: ${response.statusText}`);
      }

      const data = await response.json() as {
        success: boolean;
        data?: {
          reportedAt: string;
          status: string;
          location: Location;
        };
      };
      if (data.success && data.data) {
        const report = data.data;
        // Convert backend response to local format
        const moonSightingReport: MoonSightingReport = {
          date: new Date(report.reportedAt),
          status: report.status === 'sighted' 
            ? MoonSightingStatus.SIGHTED 
            : report.status === 'not_sighted'
            ? MoonSightingStatus.NOT_SIGHTED
            : MoonSightingStatus.PENDING,
          location: report.location,
          reportedAt: new Date(report.reportedAt)
        };

        // Cache the report locally
        const key = `${hijriYear}-${hijriMonth}`;
        this.moonSightings.set(key, moonSightingReport);

        return moonSightingReport;
      }

      return null;
    } catch (error) {
      console.error('Error fetching moon sighting from backend:', error);
      throw error;
    }
  }

  /**
   * Sync moon sightings from backend for a date range
   */
  async syncMoonSightingsFromBackend(
    startYear: number,
    startMonth: number,
    endYear: number,
    endMonth: number
  ): Promise<void> {
    const backendUrl = this.config.backendUrl;
    if (!backendUrl) {
      throw new Error('Backend URL not configured. Set backendUrl in CalendarConfig.');
    }

    try {
      const response = await fetch(
        `${backendUrl}/api/moon-sighting?confirmedOnly=true&hijriYear=${startYear}&hijriMonth=${startMonth}`
      );

      if (!response.ok) {
        throw new Error(`Backend API error: ${response.statusText}`);
      }

      const data = await response.json() as {
        success: boolean;
        data?: Array<{
          hijriYear: number;
          hijriMonth: number;
          reportedAt: string;
          status: string;
          location: Location;
        }>;
      };
      if (data.success && Array.isArray(data.data)) {
        for (const report of data.data) {
          // Only process reports within the date range
          if (
            (report.hijriYear > startYear || 
             (report.hijriYear === startYear && report.hijriMonth >= startMonth)) &&
            (report.hijriYear < endYear || 
             (report.hijriYear === endYear && report.hijriMonth <= endMonth))
          ) {
            const moonSightingReport: MoonSightingReport = {
              date: new Date(report.reportedAt),
              status: report.status === 'sighted' 
                ? MoonSightingStatus.SIGHTED 
                : report.status === 'not_sighted'
                ? MoonSightingStatus.NOT_SIGHTED
                : MoonSightingStatus.PENDING,
              location: report.location,
              reportedAt: new Date(report.reportedAt)
            };

            const key = `${report.hijriYear}-${report.hijriMonth}`;
            this.moonSightings.set(key, moonSightingReport);
          }
        }
      }
    } catch (error) {
      console.error('Error syncing moon sightings from backend:', error);
      throw error;
    }
  }

  /**
   * Apply moon sighting adjustments to date calculation
   * If moon was sighted, the month ends on day 29; if not, it continues to day 30
   */
  private applyMoonSightingAdjustments(
    hijriDate: IslamicDate,
    gregorianDate: Date
  ): IslamicDate {
    const { year, month, day } = hijriDate;
    const report = this.getMoonSightingReport(year, month);
    
    if (report) {
      const daysInMonth = getDaysInHijriMonth(year, month);
      
      // If moon was sighted on day 29, the month ends there
      // If not sighted, the month continues to day 30
      if (report.status === MoonSightingStatus.SIGHTED && day === 30) {
        // Moon was sighted, so day 30 doesn't exist - move to next month
        return this.advanceToNextMonth(hijriDate);
      } else if (report.status === MoonSightingStatus.NOT_SIGHTED && day === 29) {
        // Moon not sighted, so day 29 continues to day 30
        // Keep as day 29 for now, will be handled by getDaysInHijriMonth
        return hijriDate;
      }
    }
    
    return hijriDate;
  }

  /**
   * Advance to the next month
   */
  private advanceToNextMonth(date: IslamicDate): IslamicDate {
    if (date.month === 12) {
      return {
        year: date.year + 1,
        month: 1,
        day: 1
      };
    }
    
    return {
      year: date.year,
      month: date.month + 1,
      day: 1
    };
  }

  /**
   * Get the last day of the current month based on moon sighting
   */
  getLastDayOfMonth(hijriYear: number, hijriMonth: number): number {
    const report = this.getMoonSightingReport(hijriYear, hijriMonth);
    
    if (report) {
      if (report.status === MoonSightingStatus.SIGHTED) {
        return 29; // Month ends on day 29 if moon was sighted
      } else if (report.status === MoonSightingStatus.NOT_SIGHTED) {
        return 30; // Month continues to day 30 if moon was not sighted
      }
    }
    
    // Default: use astronomical calculation
    return getDaysInHijriMonth(hijriYear, hijriMonth);
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<CalendarConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get current configuration
   */
  getConfig(): CalendarConfig {
    return { ...this.config };
  }
}

