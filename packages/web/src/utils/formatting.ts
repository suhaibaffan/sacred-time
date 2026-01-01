import { IslamicDate } from '@sacred-time/core';

/**
 * Islamic month names
 */
export const MONTH_NAMES = [
  'Muharram',
  'Safar',
  "Rabi' al-awwal",
  "Rabi' al-thani",
  "Jumada al-awwal",
  "Jumada al-thani",
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  "Dhu al-Hijjah"
];

/**
 * Get month name from month number
 */
export function getMonthName(month: number): string {
  if (month >= 1 && month <= 12) {
    return MONTH_NAMES[month - 1];
  }
  return '';
}

/**
 * Format Islamic date
 */
export function formatDate(
  date: IslamicDate,
  options: {
    showMonthName?: boolean;
    showYear?: boolean;
    customFormat?: (date: IslamicDate) => string;
  } = {}
): string {
  if (options.customFormat) {
    return options.customFormat(date);
  }

  const parts: string[] = [date.day.toString()];

  if (options.showMonthName !== false) {
    parts.push(getMonthName(date.month));
  }

  if (options.showYear !== false) {
    parts.push(`${date.year} AH`);
  }

  return parts.join(' ');
}

/**
 * Default format: "15 Ramadan 1445 AH"
 */
export function defaultFormat(date: IslamicDate): string {
  return formatDate(date, {
    showMonthName: true,
    showYear: true
  });
}

/**
 * Short format: "15/9/1445"
 */
export function shortFormat(date: IslamicDate): string {
  return `${date.day}/${date.month}/${date.year}`;
}

/**
 * Long format: "15th of Ramadan, 1445 AH"
 */
export function longFormat(date: IslamicDate): string {
  const day = date.day;
  const suffix = day === 1 ? 'st' : day === 2 ? 'nd' : day === 3 ? 'rd' : 'th';
  return `${day}${suffix} of ${getMonthName(date.month)}, ${date.year} AH`;
}

