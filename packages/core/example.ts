/**
 * Example usage of the Islamic Calendar core library
 */

import { IslamicCalendar, MoonSightingStatus } from './src/index';

// Example: Using the calendar for Riyadh, Saudi Arabia
const calendar = new IslamicCalendar({
  location: {
    latitude: 24.7136,
    longitude: 46.6753
  },
  moonSightingMethod: 'local'
});

// Get current Islamic date
const currentDate = calendar.getCurrentDate();
console.log(`Current Islamic Date: ${currentDate.day}/${currentDate.month}/${currentDate.year} AH`);

// Get date for a specific Gregorian date
const gregorianDate = new Date('2024-03-10');
const hijriDate = calendar.getDateFor(gregorianDate);
console.log(`Gregorian ${gregorianDate.toISOString().split('T')[0]} = ${hijriDate.day}/${hijriDate.month}/${hijriDate.year} AH`);

// Report moon sighting for Ramadan 1445
calendar.reportMoonSighting(
  1445,
  9, // Ramadan
  MoonSightingStatus.SIGHTED
);

// Check moon sighting report
const report = calendar.getMoonSightingReport(1445, 9);
if (report) {
  console.log(`Moon sighting for Ramadan 1445: ${report.status}`);
}

// Get last day of month based on moon sighting
const lastDay = calendar.getLastDayOfMonth(1445, 9);
console.log(`Last day of Ramadan 1445: ${lastDay}`);

