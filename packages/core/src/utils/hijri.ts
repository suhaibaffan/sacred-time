/**
 * Convert Gregorian date to Islamic (Hijri) date
 * Uses the Umm al-Qura calendar algorithm as a base
 */
export function gregorianToHijri(gregorianDate: Date): { year: number; month: number; day: number } {
  const gYear = gregorianDate.getFullYear();
  const gMonth = gregorianDate.getMonth() + 1;
  const gDay = gregorianDate.getDate();

  // Umm al-Qura calendar conversion
  // This is an approximation; actual conversion depends on moon sighting
  let hijriYear = Math.floor((gYear - 622) * 0.970224) + 1;
  let hijriMonth = 1;
  let hijriDay = 1;

  // More accurate calculation
  const epoch = 227014; // Days since epoch for 622-07-16 (first day of Hijri calendar)
  const jd = gregorianToJulianDay(gYear, gMonth, gDay);
  const daysSinceEpoch = jd - epoch;

  hijriYear = Math.floor((daysSinceEpoch / 354.36667) + 1);
  
  // Calculate month and day
  const yearStart = Math.floor((hijriYear - 1) * 354.36667);
  const dayOfYear = daysSinceEpoch - yearStart;
  
  hijriMonth = Math.floor(dayOfYear / 29.5) + 1;
  if (hijriMonth > 12) hijriMonth = 12;
  
  hijriDay = Math.floor(dayOfYear % 29.5) + 1;
  if (hijriDay > 30) hijriDay = 30;

  return {
    year: hijriYear,
    month: hijriMonth,
    day: hijriDay
  };
}

/**
 * Convert Islamic (Hijri) date to Gregorian date
 */
export function hijriToGregorian(hijriYear: number, hijriMonth: number, hijriDay: number): Date {
  const epoch = 227014; // Days since epoch for 622-07-16
  const yearStart = Math.floor((hijriYear - 1) * 354.36667);
  const monthStart = Math.floor((hijriMonth - 1) * 29.5);
  const daysSinceEpoch = yearStart + monthStart + hijriDay - 1;
  const jd = epoch + daysSinceEpoch;
  
  return julianDayToGregorian(jd);
}

/**
 * Convert Gregorian date to Julian Day Number
 */
function gregorianToJulianDay(year: number, month: number, day: number): number {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  
  const a = Math.floor(year / 100);
  const b = 2 - a + Math.floor(a / 4);
  
  return Math.floor(365.25 * (year + 4716)) +
         Math.floor(30.6001 * (month + 1)) +
         day + b - 1524.5;
}

/**
 * Convert Julian Day Number to Gregorian date
 */
function julianDayToGregorian(jd: number): Date {
  const j = Math.floor(jd + 0.5);
  const f = jd + 0.5 - j;
  
  let a = j;
  if (j >= 2299161) {
    const k = Math.floor((j - 1867216.25) / 36524.25);
    a = j + 1 + k - Math.floor(k / 4);
  }
  
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);
  
  const day = b - d - Math.floor(30.6001 * e) + f;
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  
  return new Date(year, month - 1, Math.floor(day));
}

/**
 * Get the number of days in an Islamic month
 * Islamic months alternate between 29 and 30 days
 */
export function getDaysInHijriMonth(year: number, month: number): number {
  // In a typical Islamic year, months alternate between 29 and 30 days
  // This is a simplified version; actual calculation depends on moon sighting
  const isLeapYear = (year * 11 + 14) % 30 < 11;
  
  if (month === 12 && isLeapYear) {
    return 30;
  }
  
  // Alternating pattern (simplified)
  return month % 2 === 0 ? 29 : 30;
}

