import { MoonSightingStatus } from '../types';

/**
 * Backend API client for moon sighting reports
 */
export class BackendClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
  }

  /**
   * Report a moon sighting with a witness
   */
  async reportMoonSighting(
    hijriYear: number,
    hijriMonth: number,
    status: MoonSightingStatus,
    location: { latitude: number; longitude: number; name?: string },
    witness: {
      name: string;
      email?: string;
      phone?: string;
      location: { latitude: number; longitude: number };
    }
  ): Promise<{
    success: boolean;
    data?: any;
    message?: string;
    error?: string;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/moon-sighting/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          hijriYear,
          hijriMonth,
          status: status.toLowerCase(),
          location,
          witness
        })
      });

      const data = await response.json() as {
        success: boolean;
        data?: any;
        message?: string;
        error?: string;
      };
      return data;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error'
      };
    }
  }

  /**
   * Get confirmed moon sighting for a specific month
   */
  async getConfirmedSighting(
    hijriYear: number,
    hijriMonth: number
  ): Promise<{
    success: boolean;
    data?: any;
    error?: string;
  }> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/moon-sighting/confirmed/${hijriYear}/${hijriMonth}`
      );

      if (response.status === 404) {
        return { success: true, data: null };
      }

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json() as {
        success: boolean;
        data?: any;
        error?: string;
      };
      return data;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error'
      };
    }
  }

  /**
   * Get moon sighting reports with filters
   */
  async getMoonSightings(filters: {
    hijriYear?: number;
    hijriMonth?: number;
    latitude?: number;
    longitude?: number;
    radius?: number;
    confirmedOnly?: boolean;
  }): Promise<{
    success: boolean;
    data?: any[];
    count?: number;
    error?: string;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters.hijriYear !== undefined) params.append('hijriYear', filters.hijriYear.toString());
      if (filters.hijriMonth !== undefined) params.append('hijriMonth', filters.hijriMonth.toString());
      if (filters.latitude !== undefined) params.append('latitude', filters.latitude.toString());
      if (filters.longitude !== undefined) params.append('longitude', filters.longitude.toString());
      if (filters.radius !== undefined) params.append('radius', filters.radius.toString());
      if (filters.confirmedOnly) params.append('confirmedOnly', 'true');

      const response = await fetch(
        `${this.baseUrl}/api/moon-sighting?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json() as {
        success: boolean;
        data?: any[];
        count?: number;
        error?: string;
      };
      return data;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error'
      };
    }
  }
}

