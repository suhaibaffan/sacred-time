import {
  MoonSightingReportRequest,
  MoonSightingReportResponse,
  GetMoonSightingQuery,
  Location,
  Witness
} from '../models/types';

/**
 * Service for managing moon sighting reports
 * Requires 2 witnesses from the same location to confirm a sighting
 */
export class MoonSightingService {
  private db: any;
  private readonly REQUIRED_WITNESSES = 2;
  private readonly LOCATION_THRESHOLD_KM = 10; // Witnesses must be within 10km of each other

  constructor(db: any) {
    this.db = db;
  }

  /**
   * Calculate distance between two coordinates in kilometers (Haversine formula)
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Check if two locations are within the threshold distance
   */
  private areLocationsClose(
    loc1: Location,
    loc2: Location,
    thresholdKm: number = this.LOCATION_THRESHOLD_KM
  ): boolean {
    const distance = this.calculateDistance(
      loc1.latitude,
      loc1.longitude,
      loc2.latitude,
      loc2.longitude
    );
    return distance <= thresholdKm;
  }

  /**
   * Report a moon sighting with a witness
   * Returns the report with updated confirmation status
   */
  reportMoonSighting(request: MoonSightingReportRequest): MoonSightingReportResponse {
    const { hijriYear, hijriMonth, status, location, witness } = request;

    // Check if a report already exists for this month and location
    const existingReport = this.db
      .prepare(
        `SELECT id FROM moon_sighting_reports 
         WHERE hijri_year = ? AND hijri_month = ? 
         AND ABS(location_latitude - ?) < 0.1 
         AND ABS(location_longitude - ?) < 0.1`
      )
      .get(hijriYear, hijriMonth, location.latitude, location.longitude) as
      | { id: number }
      | undefined;

    let reportId: number;

    if (existingReport) {
      reportId = existingReport.id;
    } else {
      // Create new report
      const insertReport = this.db.prepare(`
        INSERT INTO moon_sighting_reports 
        (hijri_year, hijri_month, status, location_latitude, location_longitude, location_name)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      const result = insertReport.run(
        hijriYear,
        hijriMonth,
        status,
        location.latitude,
        location.longitude,
        location.name || null
      );

      reportId = result.lastInsertRowid as number;
    }

    // Check if witness already reported for this report
    const existingWitness = this.db
      .prepare(
        `SELECT id FROM witnesses 
         WHERE report_id = ? AND witness_name = ? 
         AND ABS(location_latitude - ?) < 0.1 
         AND ABS(location_longitude - ?) < 0.1`
      )
      .get(
        reportId,
        witness.name,
        witness.location.latitude,
        witness.location.longitude
      );

    if (!existingWitness) {
      // Add witness
      const insertWitness = this.db.prepare(`
        INSERT INTO witnesses 
        (report_id, witness_name, witness_email, witness_phone, location_latitude, location_longitude)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      insertWitness.run(
        reportId,
        witness.name,
        witness.email || null,
        witness.phone || null,
        witness.location.latitude,
        witness.location.longitude
      );
    }

    // Check if we have enough witnesses to confirm
    this.checkAndConfirmReport(reportId, location);

    // Return the updated report
    return this.getReportById(reportId);
  }

  /**
   * Check if a report has enough witnesses from the same location to confirm
   */
  private checkAndConfirmReport(reportId: number, referenceLocation: Location): void {
    // Get all witnesses for this report
    const witnesses = this.db
      .prepare(
        `SELECT location_latitude, location_longitude 
         FROM witnesses WHERE report_id = ?`
      )
      .all(reportId) as Array<{ location_latitude: number; location_longitude: number }>;

    // Group witnesses by location (within threshold)
    const locationGroups: Location[][] = [];
    
    for (const witness of witnesses) {
      const witnessLoc: Location = {
        latitude: witness.location_latitude,
        longitude: witness.location_longitude
      };

      // Find if this witness belongs to an existing group
      let addedToGroup = false;
      for (const group of locationGroups) {
        if (this.areLocationsClose(witnessLoc, group[0])) {
          group.push(witnessLoc);
          addedToGroup = true;
          break;
        }
      }

      // Create new group if not added
      if (!addedToGroup) {
        locationGroups.push([witnessLoc]);
      }
    }

    // Check if any location group has enough witnesses
    const hasEnoughWitnesses = locationGroups.some(
      (group) => group.length >= this.REQUIRED_WITNESSES
    );

    if (hasEnoughWitnesses) {
      // Update report as confirmed
      const updateReport = this.db.prepare(`
        UPDATE moon_sighting_reports 
        SET is_confirmed = 1, confirmed_at = CURRENT_TIMESTAMP
        WHERE id = ? AND is_confirmed = 0
      `);
      updateReport.run(reportId);
    }
  }

  /**
   * Get moon sighting report by ID
   */
  getReportById(id: number): MoonSightingReportResponse {
    const report = this.db
      .prepare(
        `SELECT 
          id, hijri_year, hijri_month, status, 
          location_latitude, location_longitude, location_name,
          reported_at, confirmed_at, is_confirmed
         FROM moon_sighting_reports 
         WHERE id = ?`
      )
      .get(id) as {
        id: number;
        hijri_year: number;
        hijri_month: number;
        status: string;
        location_latitude: number;
        location_longitude: number;
        location_name: string | null;
        reported_at: string;
        confirmed_at: string | null;
        is_confirmed: number;
      };

    if (!report) {
      throw new Error(`Report with id ${id} not found`);
    }

    // Get witnesses
    const witnesses = this.db
      .prepare(
        `SELECT witness_name, witness_email, witness_phone, reported_at
         FROM witnesses 
         WHERE report_id = ?`
      )
      .all(id) as Array<{
        witness_name: string;
        witness_email: string | null;
        witness_phone: string | null;
        reported_at: string;
      }>;

    return {
      id: report.id,
      hijriYear: report.hijri_year,
      hijriMonth: report.hijri_month,
      status: report.status as any,
      location: {
        latitude: report.location_latitude,
        longitude: report.location_longitude,
        name: report.location_name || undefined
      },
      reportedAt: report.reported_at,
      confirmedAt: report.confirmed_at || undefined,
      isConfirmed: report.is_confirmed === 1,
      witnessCount: witnesses.length,
      witnesses: witnesses.map((w) => ({
        name: w.witness_name,
        email: w.witness_email || undefined,
        phone: w.witness_phone || undefined,
        reportedAt: w.reported_at
      }))
    };
  }

  /**
   * Get moon sighting reports with optional filters
   */
  getMoonSightings(query: GetMoonSightingQuery): MoonSightingReportResponse[] {
    let sql = `
      SELECT 
        id, hijri_year, hijri_month, status,
        location_latitude, location_longitude, location_name,
        reported_at, confirmed_at, is_confirmed
      FROM moon_sighting_reports
      WHERE 1=1
    `;
    const params: any[] = [];

    if (query.hijriYear !== undefined) {
      sql += ' AND hijri_year = ?';
      params.push(query.hijriYear);
    }

    if (query.hijriMonth !== undefined) {
      sql += ' AND hijri_month = ?';
      params.push(query.hijriMonth);
    }

    if (query.confirmedOnly) {
      sql += ' AND is_confirmed = 1';
    }

    sql += ' ORDER BY hijri_year DESC, hijri_month DESC, reported_at DESC';

    const reports = this.db.prepare(sql).all(...params) as Array<{
      id: number;
      hijri_year: number;
      hijri_month: number;
      status: string;
      location_latitude: number;
      location_longitude: number;
      location_name: string | null;
      reported_at: string;
      confirmed_at: string | null;
      is_confirmed: number;
    }>;

    // Filter by location radius if provided
    let filteredReports = reports;
    if (query.latitude !== undefined && query.longitude !== undefined) {
      const radius = query.radius || 50; // Default 50km radius
      filteredReports = reports.filter((report) => {
        const distance = this.calculateDistance(
          query.latitude!,
          query.longitude!,
          report.location_latitude,
          report.location_longitude
        );
        return distance <= radius;
      });
    }

    // Get witnesses for each report
    return filteredReports.map((report) => {
      const witnesses = this.db
        .prepare(
          `SELECT witness_name, witness_email, witness_phone, reported_at
           FROM witnesses 
           WHERE report_id = ?`
        )
        .all(report.id) as Array<{
          witness_name: string;
          witness_email: string | null;
          witness_phone: string | null;
          reported_at: string;
        }>;

      return {
        id: report.id,
        hijriYear: report.hijri_year,
        hijriMonth: report.hijri_month,
        status: report.status as any,
        location: {
          latitude: report.location_latitude,
          longitude: report.location_longitude,
          name: report.location_name || undefined
        },
        reportedAt: report.reported_at,
        confirmedAt: report.confirmed_at || undefined,
        isConfirmed: report.is_confirmed === 1,
        witnessCount: witnesses.length,
        witnesses: witnesses.map((w) => ({
          name: w.witness_name,
          email: w.witness_email || undefined,
          phone: w.witness_phone || undefined,
          reportedAt: w.reported_at
        }))
      };
    });
  }

  /**
   * Get confirmed moon sighting for a specific month
   */
  getConfirmedSighting(hijriYear: number, hijriMonth: number): MoonSightingReportResponse | null {
    const reports = this.getMoonSightings({
      hijriYear,
      hijriMonth,
      confirmedOnly: true
    });

    // Return the first confirmed report (most recent)
    return reports.length > 0 ? reports[0] : null;
  }
}

