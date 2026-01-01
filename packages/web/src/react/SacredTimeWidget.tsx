'use client'

import React, { useEffect, useState, useRef } from 'react';
import { IslamicCalendar, Location } from '@sacred-time/core';
import { detectLocation } from '../utils/location';
import { formatDate, getMonthName } from '../utils/formatting';
import { DisplayDate } from '../types';

export interface SacredTimeWidgetProps {
  /** User's location (auto-detected if not provided) */
  location?: Location;
  /** Backend API URL for moon sighting reports */
  backendUrl?: string;
  /** Update interval in milliseconds (default: 60000 = 1 minute) */
  updateInterval?: number;
  /** Display format options */
  format?: {
    showMonthName?: boolean;
    showYear?: boolean;
    customFormat?: (date: { year: number; month: number; day: number }) => string;
  };
  /** CSS class prefix for styling */
  className?: string;
  /** Auto-detect location */
  autoDetectLocation?: boolean;
  /** Callback when date changes */
  onDateChange?: (date: { year: number; month: number; day: number }) => void;
  /** Callback when location is detected */
  onLocationDetected?: (location: Location) => void;
  /** Callback on error */
  onError?: (error: Error) => void;
}

/**
 * React component for displaying Islamic calendar date
 */
export const SacredTimeWidget: React.FC<SacredTimeWidgetProps> = ({
  location,
  backendUrl,
  updateInterval = 60000,
  format = {},
  className = 'sacred-time-widget',
  autoDetectLocation = true,
  onDateChange,
  onLocationDetected,
  onError
}) => {
  const [date, setDate] = useState<DisplayDate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const calendarRef = useRef<IslamicCalendar | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        let userLocation = location;

        // Auto-detect location if needed
        if (autoDetectLocation && !userLocation) {
          try {
            userLocation = await detectLocation();
            onLocationDetected?.(userLocation);
          } catch (error) {
            console.warn('Location detection failed:', error);
            // Use default location (Makkah)
            userLocation = { latitude: 21.3891, longitude: 39.8579 };
          }
        }

        // Initialize calendar
        calendarRef.current = new IslamicCalendar({
          location: userLocation || { latitude: 21.3891, longitude: 39.8579 },
          backendUrl
        });

        // Fetch initial date
        await updateDate();

        // Set up auto-update
        intervalRef.current = setInterval(updateDate, updateInterval);
        setIsLoading(false);
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        onError?.(err);
        setIsLoading(false);
      }
    };

    const updateDate = async () => {
      if (!calendarRef.current) return;

      try {
        // Try to fetch from backend if configured
        if (backendUrl) {
          const currentDate = calendarRef.current.getCurrentDate();
          try {
            await calendarRef.current.fetchMoonSightingFromBackend(
              currentDate.year,
              currentDate.month
            );
          } catch (error) {
            // Silently fail
          }
        }

        const hijriDate = calendarRef.current.getCurrentDate();
        const monthName = getMonthName(hijriDate.month);
        const formatted = formatDate(hijriDate, format);

        const displayDate: DisplayDate = {
          year: hijriDate.year,
          month: hijriDate.month,
          day: hijriDate.day,
          monthName,
          formatted
        };

        setDate(displayDate);
        onDateChange?.(hijriDate);
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        onError?.(err);
      }
    };

    init();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [location, backendUrl, updateInterval, autoDetectLocation]);

  if (isLoading) {
    return <div className={className}>Loading...</div>;
  }

  if (!date) {
    return <div className={className}>Unable to load date</div>;
  }

  return (
    <div className={className}>
      <div className={`${className}__container`}>
        <div className={`${className}__date`}>
          <span className={`${className}__day`}>{date.day}</span>
          <span className={`${className}__month`}>{date.monthName}</span>
          <span className={`${className}__year`}>{date.year} AH</span>
        </div>
        <div className={`${className}__formatted`}>{date.formatted}</div>
      </div>
    </div>
  );
};

