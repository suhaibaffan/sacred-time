import * as SunCalc from 'suncalc';

/**
 * Get sunset time for a given date and location
 */
export function getSunset(date: Date, location: { latitude: number; longitude: number }): Date {
  const times = SunCalc.getTimes(date, location.latitude, location.longitude);
  return times.sunset;
}

/**
 * Get sunrise time for a given date and location
 */
export function getSunrise(date: Date, location: { latitude: number; longitude: number }): Date {
  const times = SunCalc.getTimes(date, location.latitude, location.longitude);
  return times.sunrise;
}

/**
 * Check if current time is after sunset for a given date and location
 */
export function isAfterSunset(date: Date, location: { latitude: number; longitude: number }): boolean {
  const sunset = getSunset(date, location);
  const now = new Date();
  return now >= sunset;
}

/**
 * Get the next sunset time from now
 */
export function getNextSunset(location: { latitude: number; longitude: number }): Date {
  const today = new Date();
  const sunset = getSunset(today, location);
  
  if (new Date() >= sunset) {
    // Sunset has passed today, get tomorrow's sunset
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return getSunset(tomorrow, location);
  }
  
  return sunset;
}

