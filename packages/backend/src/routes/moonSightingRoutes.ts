import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { MoonSightingService } from '../services/moonSightingService';

const router = Router();

// Validation schemas
const reportSchema = z.object({
  hijriYear: z.number().int().min(1).max(2000),
  hijriMonth: z.number().int().min(1).max(12),
  status: z.enum(['sighted', 'not_sighted', 'pending']),
  location: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    name: z.string().optional()
  }),
  witness: z.object({
    name: z.string().min(1),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    location: z.object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180)
    })
  })
});

const querySchema = z.object({
  hijriYear: z.string().transform(Number).optional(),
  hijriMonth: z.string().transform(Number).optional(),
  latitude: z.string().transform(Number).optional(),
  longitude: z.string().transform(Number).optional(),
  radius: z.string().transform(Number).optional(),
  confirmedOnly: z.string().transform((val) => val === 'true').optional()
});

export function createMoonSightingRoutes(service: MoonSightingService): Router {
  /**
   * POST /api/moon-sighting/report
   * Report a moon sighting with a witness
   */
  router.post('/report', (req: Request, res: Response) => {
    try {
      const validated = reportSchema.parse(req.body);
      const report = service.reportMoonSighting(validated);
      res.status(201).json({
        success: true,
        data: report,
        message: report.isConfirmed
          ? 'Moon sighting confirmed with sufficient witnesses'
          : `Report received. ${report.witnessCount}/${2} witnesses. Need ${2 - report.witnessCount} more witness(es) from the same location to confirm.`
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation error',
          details: error.errors
        });
      } else {
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : 'Internal server error'
        });
      }
    }
  });

  /**
   * GET /api/moon-sighting
   * Get moon sighting reports with optional filters
   */
  router.get('/', (req: Request, res: Response) => {
    try {
      const query = querySchema.parse(req.query);
      const reports = service.getMoonSightings(query);
      res.json({
        success: true,
        data: reports,
        count: reports.length
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation error',
          details: error.errors
        });
      } else {
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : 'Internal server error'
        });
      }
    }
  });

  /**
   * GET /api/moon-sighting/:id
   * Get a specific moon sighting report by ID
   */
  router.get('/:id', (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid report ID'
        });
      }

      const report = service.getReportById(id);
      res.json({
        success: true,
        data: report
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: error instanceof Error ? error.message : 'Report not found'
      });
    }
  });

  /**
   * GET /api/moon-sighting/confirmed/:year/:month
   * Get confirmed moon sighting for a specific month
   */
  router.get('/confirmed/:year/:month', (req: Request, res: Response) => {
    try {
      const year = parseInt(req.params.year, 10);
      const month = parseInt(req.params.month, 10);

      if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
        return res.status(400).json({
          success: false,
          error: 'Invalid year or month'
        });
      }

      const report = service.getConfirmedSighting(year, month);
      if (report) {
        res.json({
          success: true,
          data: report
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'No confirmed moon sighting found for this month'
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      });
    }
  });

  return router;
}

