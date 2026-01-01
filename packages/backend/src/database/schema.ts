import path from 'path';

// Use require for better-sqlite3 to avoid type issues
// eslint-disable-next-line @typescript-eslint/no-var-requires
const Database = require('better-sqlite3');

/**
 * Initialize database schema for moon sighting reports
 */
export function initializeDatabase(dbPath?: string): any {
  const db = new Database(dbPath || path.join(process.cwd(), 'sacredtime.db'));
  
  // Moon sighting reports table
  db.exec(`
    CREATE TABLE IF NOT EXISTS moon_sighting_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hijri_year INTEGER NOT NULL,
      hijri_month INTEGER NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('sighted', 'not_sighted', 'pending')),
      location_latitude REAL NOT NULL,
      location_longitude REAL NOT NULL,
      location_name TEXT,
      reported_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      confirmed_at DATETIME,
      is_confirmed INTEGER DEFAULT 0,
      UNIQUE(hijri_year, hijri_month, location_latitude, location_longitude)
    )
  `);
  
  // Witnesses table
  db.exec(`
    CREATE TABLE IF NOT EXISTS witnesses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_id INTEGER NOT NULL,
      witness_name TEXT NOT NULL,
      witness_email TEXT,
      witness_phone TEXT,
      location_latitude REAL NOT NULL,
      location_longitude REAL NOT NULL,
      reported_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (report_id) REFERENCES moon_sighting_reports(id) ON DELETE CASCADE
    )
  `);
  
  // Create indexes for better query performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_reports_year_month ON moon_sighting_reports(hijri_year, hijri_month);
    CREATE INDEX IF NOT EXISTS idx_reports_location ON moon_sighting_reports(location_latitude, location_longitude);
    CREATE INDEX IF NOT EXISTS idx_witnesses_report ON witnesses(report_id);
  `);
  
  return db;
}

