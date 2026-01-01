# @sacred-time/core

Core Islamic calendar library with sunset-based date changes and moon sighting support.

## Installation

```bash
npm install @sacred-time/core
```

## Usage

```typescript
import { IslamicCalendar, MoonSightingStatus } from '@sacred-time/core';

const calendar = new IslamicCalendar({
  location: {
    latitude: 24.7136,
    longitude: 46.6753
  }
});

// Get current date (changes at sunset)
const date = calendar.getCurrentDate();

// Report moon sighting
calendar.reportMoonSighting(1445, 9, MoonSightingStatus.SIGHTED);
```

## API

See main README for full API documentation.

