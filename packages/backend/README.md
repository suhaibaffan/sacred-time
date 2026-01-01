# @sacred-time/backend

Backend API for moon sighting reports with witness validation. Requires 2 witnesses from the same location (within 10km) to confirm a moon sighting.

## Features

- 🌙 Moon sighting report submission with witness information
- ✅ Two-witness validation system (requires 2 witnesses from same location)
- 📍 Location-based filtering and radius search
- 🔍 Query confirmed sightings by year/month
- 💾 SQLite database for data persistence

## Setup

1. Install dependencies:
```bash
npm install
```

**Note:** If you encounter C++20 compilation errors with `better-sqlite3` on Node.js v25+, you may need to:

**Option 1: Set environment variable before install:**
```bash
export CXXFLAGS="-std=c++20"
npm install
```

**Option 2: Use a Node.js version manager to switch to Node.js 20 LTS:**
```bash
nvm install 20
nvm use 20
npm install
```

2. Copy environment file:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`:
```
PORT=3000
DB_PATH=./sacredtime.db
NODE_ENV=development
```

4. Build the project:
```bash
npm run build
```

5. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### Health Check
```
GET /health
```

### Report Moon Sighting
```
POST /api/moon-sighting/report
Content-Type: application/json

{
  "hijriYear": 1445,
  "hijriMonth": 9,
  "status": "sighted",
  "location": {
    "latitude": 24.7136,
    "longitude": 46.6753,
    "name": "Riyadh"
  },
  "witness": {
    "name": "Ahmed Ali",
    "email": "ahmed@example.com",
    "phone": "+966501234567",
    "location": {
      "latitude": 24.7140,
      "longitude": 46.6755
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "hijriYear": 1445,
    "hijriMonth": 9,
    "status": "sighted",
    "location": {...},
    "reportedAt": "2024-03-10T18:00:00Z",
    "confirmedAt": "2024-03-10T18:30:00Z",
    "isConfirmed": true,
    "witnessCount": 2,
    "witnesses": [...]
  },
  "message": "Moon sighting confirmed with sufficient witnesses"
}
```

### Get Moon Sightings
```
GET /api/moon-sighting?hijriYear=1445&hijriMonth=9&confirmedOnly=true
```

Query parameters:
- `hijriYear` (optional): Filter by Hijri year
- `hijriMonth` (optional): Filter by Hijri month
- `latitude` (optional): Center latitude for radius search
- `longitude` (optional): Center longitude for radius search
- `radius` (optional): Search radius in kilometers (default: 50km)
- `confirmedOnly` (optional): Only return confirmed sightings

### Get Specific Report
```
GET /api/moon-sighting/:id
```

### Get Confirmed Sighting for Month
```
GET /api/moon-sighting/confirmed/:year/:month
```

## Witness Validation

The system requires **2 witnesses from the same location** (within 10km of each other) to confirm a moon sighting:

1. First witness submits a report → Status: Pending
2. Second witness from same location submits → Status: Confirmed ✅

Witnesses must be within 10km of each other to be considered from the "same location".

## Database Schema

### moon_sighting_reports
- `id`: Primary key
- `hijri_year`: Hijri year
- `hijri_month`: Hijri month (1-12)
- `status`: 'sighted', 'not_sighted', or 'pending'
- `location_latitude`, `location_longitude`: Report location
- `location_name`: Optional location name
- `reported_at`: Timestamp
- `confirmed_at`: Timestamp when confirmed
- `is_confirmed`: Boolean (0 or 1)

### witnesses
- `id`: Primary key
- `report_id`: Foreign key to moon_sighting_reports
- `witness_name`: Name of witness
- `witness_email`: Optional email
- `witness_phone`: Optional phone
- `location_latitude`, `location_longitude`: Witness location
- `reported_at`: Timestamp

## Integration with Core Library

The core library can be configured to fetch moon sightings from this backend:

```typescript
import { IslamicCalendar } from '@sacred-time/core';

const calendar = new IslamicCalendar({
  location: { latitude: 24.7136, longitude: 46.6753 },
  backendUrl: 'http://localhost:3000' // Backend API URL
});

// Fetch and use confirmed sightings
await calendar.fetchMoonSightingFromBackend(1445, 9);
```

## Troubleshooting

### C++20 Compilation Error with better-sqlite3

If you see errors like `"C++20 or later required."` when installing `better-sqlite3` on Node.js v25+:

**Solution 1: Set C++20 flag before install**
```bash
export CXXFLAGS="-std=c++20"
npm install
```

**Solution 2: Use Node.js 20 LTS (recommended)**
```bash
nvm install 20
nvm use 20
npm install
```

**Solution 3: Update Xcode Command Line Tools**
```bash
xcode-select --install
```

## Development

The backend uses:
- **Express.js** for the API server
- **better-sqlite3** for database
- **Zod** for request validation
- **TypeScript** for type safety

## License

MIT
