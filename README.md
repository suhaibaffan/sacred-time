# SacredTime - Islamic Calendar Monorepo

A comprehensive Islamic (Hijri) calendar library with sunset-based date changes and moon sighting support. This monorepo provides core calendar logic and easy integration with Android and iOS native calendars.

## Features

- 🌙 **Sunset-based Date Changes**: Dates change at sunset, not midnight, following Islamic tradition
- 🌒 **Moon Sighting Support**: Update the last day of the month based on actual moon sighting reports
- 👥 **Two-Witness Validation**: Backend system requires 2 witnesses from the same location to confirm moon sightings
- 🌍 **Automatic Location Detection**: Web plugin automatically detects user location for accurate dates
- 📱 **Native Calendar Integration**: Easy integration with Android and iOS calendar apps
- 🗓️ **Lunar Calendar Calculations**: Accurate Hijri calendar conversions and calculations
- 🔌 **Backend API**: RESTful API for moon sighting reports with witness validation
- 🌐 **Web Plugin**: Easy-to-integrate widget for websites with React support
- 📦 **Monorepo Structure**: Organized packages for core library, backend, web, Android, and iOS modules
- 📚 **Documentation Website**: Comprehensive docs site showcasing all modules

## Project Structure

```
SacredTime/
├── packages/
│   ├── core/          # Core TypeScript library
│   ├── backend/        # Backend API server (Express/Node.js)
│   ├── web/            # Web plugin for website integration
│   ├── docs/           # Documentation website (Next.js)
│   ├── android/        # Android Kotlin module
│   └── ios/            # iOS Swift module
├── package.json        # Root workspace configuration
└── README.md
```

## Installation

### Web Plugin (Website Integration)

The easiest way to add Islamic calendar dates to your website:

```bash
npm install @sacred-time/web
```

Or use via CDN (when published):
```html
<script src="https://cdn.jsdelivr.net/npm/@sacred-time/web/dist/index.umd.js"></script>
```

**Quick Start:**
```html
<div id="sacred-time-widget"></div>
<script>
  SacredTime.initSacredTime({
    target: 'sacred-time-widget',
    autoDetectLocation: true
  });
</script>
```

See [packages/web/README.md](packages/web/README.md) for full documentation.

### Backend API

1. Navigate to the backend package:
```bash
cd packages/backend
npm install
```

2. Copy environment file and configure:
```bash
cp .env.example .env
```

3. Start the server:
```bash
npm run dev  # Development mode
# or
npm start    # Production mode
```

The backend API will run on `http://localhost:3000` by default.

### Core Library (TypeScript/JavaScript)

```bash
npm install @sacred-time/core
```

### Android

Add the module to your `build.gradle`:

```gradle
dependencies {
    implementation project(':sacredtime-android')
}
```

### iOS

Add to your `Podfile`:

```ruby
pod 'SacredTimeCalendar', :path => '../packages/ios'
```

## Usage

### Core Library (TypeScript/JavaScript)

```typescript
import { IslamicCalendar, MoonSightingStatus } from '@sacred-time/core';

// Initialize with your location
const calendar = new IslamicCalendar({
  location: {
    latitude: 24.7136,  // Example: Riyadh
    longitude: 46.6753
  }
});

// Get current Islamic date (changes at sunset)
const currentDate = calendar.getCurrentDate();
console.log(`${currentDate.day} ${currentDate.month} ${currentDate.year} AH`);

// Report moon sighting
calendar.reportMoonSighting(
  1445,  // Hijri year
  9,     // Month (Ramadan)
  MoonSightingStatus.SIGHTED
);

// Get date for a specific Gregorian date
const hijriDate = calendar.getDateFor(new Date('2024-03-10'));

// Configure backend integration (optional)
const calendarWithBackend = new IslamicCalendar({
  location: {
    latitude: 24.7136,
    longitude: 46.6753
  },
  backendUrl: 'http://localhost:3000' // Backend API URL
});

// Fetch confirmed moon sighting from backend
await calendarWithBackend.fetchMoonSightingFromBackend(1445, 9);

// Report moon sighting to backend (requires BackendClient)
import { BackendClient } from '@sacred-time/core';

const backendClient = new BackendClient('http://localhost:3000');
await backendClient.reportMoonSighting(
  1445, 9, MoonSightingStatus.SIGHTED,
  { latitude: 24.7136, longitude: 46.6753, name: 'Riyadh' },
  {
    name: 'Ahmed Ali',
    email: 'ahmed@example.com',
    location: { latitude: 24.7140, longitude: 46.6755 }
  }
);
```

### Android (Kotlin)

```kotlin
import com.sacredtime.calendar.IslamicCalendar
import com.sacredtime.calendar.Location
import com.sacredtime.calendar.MoonSightingStatus

// Initialize
val location = Location(24.7136, 46.6753) // Riyadh
val config = CalendarConfig(location)
val calendar = IslamicCalendar(context, config)

// Get current date
val currentDate = calendar.getCurrentDate()
println("${currentDate.day} ${currentDate.month} ${currentDate.year} AH")

// Report moon sighting
calendar.reportMoonSighting(
    hijriYear = 1445,
    hijriMonth = 9,
    status = MoonSightingStatus.SIGHTED
)

// Add to Android Calendar
val startDate = Date()
val endDate = Date(System.currentTimeMillis() + 365L * 24 * 60 * 60 * 1000)
calendar.addToAndroidCalendar(
    calendarName = "Islamic Calendar",
    startDate = startDate,
    endDate = endDate
)
```

### iOS (Swift)

```swift
import SacredTimeCalendar

// Initialize
let location = Location(latitude: 24.7136, longitude: 46.6753) // Riyadh
let config = CalendarConfig(location: location)
let calendar = IslamicCalendar(config: config)

// Get current date
let currentDate = calendar.getCurrentDate()
print("\(currentDate.day) \(currentDate.month) \(currentDate.year) AH")

// Report moon sighting
calendar.reportMoonSighting(
    hijriYear: 1445,
    hijriMonth: 9,
    status: .sighted
)

// Add to iOS Calendar
let startDate = Date()
let endDate = Date(timeIntervalSinceNow: 365 * 24 * 60 * 60)
calendar.addToIOSCalendar(
    calendarName: "Islamic Calendar",
    startDate: startDate,
    endDate: endDate
) { result in
    switch result {
    case .success(let calendar):
        print("Calendar created: \(calendar.title)")
    case .failure(let error):
        print("Error: \(error)")
    }
}
```

## Key Concepts

### Sunset-based Date Changes

In Islamic tradition, the day begins at sunset (Maghrib). This library automatically adjusts dates based on sunset times for your location. If the current time is before sunset, it uses the previous day's date.

### Moon Sighting

The Islamic calendar is lunar, and months can be either 29 or 30 days depending on moon sighting:

- **Moon Sighted on Day 29**: The month ends on day 29, and the next month begins
- **Moon Not Sighted on Day 29**: The month continues to day 30

You can report moon sightings using the `reportMoonSighting()` method, which will automatically adjust date calculations.

### Two-Witness Validation

The backend API implements a two-witness validation system:

1. **First Witness**: Submits a moon sighting report → Status: Pending
2. **Second Witness**: From the same location (within 10km) submits → Status: Confirmed ✅

A moon sighting is only confirmed when **2 witnesses from the same location** (within 10km of each other) have reported. This ensures accuracy and follows Islamic tradition requiring multiple witnesses for moon sighting confirmation.

## Development

### Building

```bash
# Install dependencies
npm install

# Build all packages
npm run build

# Build specific package
cd packages/core && npm run build
```

### Testing

```bash
npm test
```

## API Reference

### Core Library

#### `IslamicCalendar`

Main class for Islamic calendar operations.

**Methods:**
- `getCurrentDate(): IslamicDate` - Get current Islamic date (sunset-aware)
- `getDateFor(gregorianDate: Date): IslamicDate` - Convert Gregorian date to Islamic
- `reportMoonSighting(year, month, status, location?, reportedAt?): void` - Report moon sighting
- `getMoonSightingReport(year, month): MoonSightingReport | undefined` - Get moon sighting report
- `getLastDayOfMonth(year, month): number` - Get last day of month based on moon sighting

#### Types

- `IslamicDate`: `{ year: number, month: number, day: number }`
- `MoonSightingStatus`: `SIGHTED | NOT_SIGHTED | PENDING`
- `Location`: `{ latitude: number, longitude: number }`
- `CalendarConfig`: Configuration for calendar instance

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Notes

- The core library uses the `suncalc` package for accurate sunset calculations
- Date conversions use the Umm al-Qura calendar algorithm as a base
- Moon sighting reports override astronomical calculations when provided
- Calendar integration requires appropriate permissions on both Android and iOS

## Backend API

The backend provides RESTful endpoints for moon sighting reports:

- `POST /api/moon-sighting/report` - Report a moon sighting with witness
- `GET /api/moon-sighting` - Get moon sightings with filters
- `GET /api/moon-sighting/:id` - Get specific report
- `GET /api/moon-sighting/confirmed/:year/:month` - Get confirmed sighting for month

See [packages/backend/README.md](packages/backend/README.md) for detailed API documentation.

## Future Enhancements

- [ ] More accurate astronomical calculations
- [ ] Support for different moon sighting methodologies
- [ ] Pre-computed moon sighting data
- [ ] React Native bindings
- [ ] Web component support
- [ ] Authentication and authorization for backend
- [ ] Witness verification system

