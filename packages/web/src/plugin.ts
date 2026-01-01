import { IslamicCalendar, Location, MoonSightingStatus } from '@sacred-time/core';
import { detectLocation } from './utils/location';
import { formatDate, getMonthName, defaultFormat } from './utils/formatting';
import { WebPluginConfig, RequiredWebPluginConfig, DisplayDate } from './types';

/**
 * SacredTime Web Plugin
 * Easy-to-integrate Islamic calendar widget for websites
 */
export class SacredTimePlugin {
  private calendar: IslamicCalendar;
  private config: RequiredWebPluginConfig;
  private targetElement: HTMLElement | null = null;
  private updateIntervalId: NodeJS.Timeout | null = null;
  private currentDate: DisplayDate | null = null;

  constructor(config: WebPluginConfig = {}) {
    // Set defaults
    this.config = {
      target: config.target || 'sacred-time-widget',
      location: config.location,
      backendUrl: config.backendUrl,
      updateInterval: config.updateInterval || 60000, // 1 minute
      format: {
        showMonthName: config.format?.showMonthName !== false,
        showYear: config.format?.showYear !== false,
        customFormat: config.format?.customFormat
      },
      classPrefix: config.classPrefix || 'sacred-time',
      autoDetectLocation: config.autoDetectLocation !== false,
      onDateChange: config.onDateChange || (() => {}),
      onLocationDetected: config.onLocationDetected || (() => {}),
      onError: config.onError || (() => {})
    } as RequiredWebPluginConfig;

    // Initialize calendar with temporary location (will be updated)
    this.calendar = new IslamicCalendar({
      location: this.config.location || { latitude: 21.3891, longitude: 39.8579 }, // Default: Makkah
      backendUrl: this.config.backendUrl
    });
  }

  /**
   * Initialize the plugin
   */
  async init(): Promise<void> {
    try {
      // Detect location if needed
      if (this.config.autoDetectLocation && !this.config.location) {
        const location = await detectLocation();
        this.calendar.updateConfig({ location });
        this.config.onLocationDetected?.(location);
      }

      // Find target element
      if (typeof this.config.target === 'string') {
        this.targetElement = document.getElementById(this.config.target) ||
          document.querySelector(this.config.target) as HTMLElement;
      } else if (this.config.target instanceof HTMLElement) {
        this.targetElement = this.config.target;
      } else {
        // Create element if not found
        this.targetElement = document.createElement('div');
        this.targetElement.id = typeof this.config.target === 'string' ? this.config.target : 'sacred-time-widget';
        document.body.appendChild(this.targetElement);
      }

      if (!this.targetElement) {
        throw new Error('Target element not found and could not be created');
      }

      // Add CSS class
      this.targetElement.classList.add(this.config.classPrefix);

      // Initial render
      await this.update();

      // Set up auto-update
      this.startAutoUpdate();
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      this.config.onError?.(err);
      throw error;
    }
  }

  /**
   * Update the displayed date
   */
  async update(): Promise<void> {
    try {
      // Try to fetch from backend if configured
      if (this.config.backendUrl) {
        const currentDate = this.calendar.getCurrentDate();
        try {
          await this.calendar.fetchMoonSightingFromBackend(currentDate.year, currentDate.month);
        } catch (error) {
          // Silently fail and use local data
          console.warn('Failed to fetch moon sighting from backend:', error);
        }
      }

      const hijriDate = this.calendar.getCurrentDate();
      const monthName = getMonthName(hijriDate.month);
      const formatted = formatDate(hijriDate, this.config.format);

      this.currentDate = {
        year: hijriDate.year,
        month: hijriDate.month,
        day: hijriDate.day,
        monthName,
        formatted
      };

      // Render
      if (this.targetElement) {
        this.render();
      }

      // Callback
      this.config.onDateChange?.(hijriDate);
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      this.config.onError?.(err);
    }
  }

  /**
   * Render the date to the DOM
   */
  private render(): void {
    if (!this.targetElement || !this.currentDate) return;

    const { day, month, year, monthName, formatted } = this.currentDate;

    this.targetElement.innerHTML = `
      <div class="${this.config.classPrefix}__container">
        <div class="${this.config.classPrefix}__date">
          <span class="${this.config.classPrefix}__day">${day}</span>
          <span class="${this.config.classPrefix}__month">${monthName}</span>
          <span class="${this.config.classPrefix}__year">${year} AH</span>
        </div>
        <div class="${this.config.classPrefix}__formatted">${formatted}</div>
      </div>
    `;
  }

  /**
   * Start automatic updates
   */
  private startAutoUpdate(): void {
    if (this.updateIntervalId) {
      clearInterval(this.updateIntervalId);
    }

    this.updateIntervalId = setInterval(() => {
      this.update();
    }, this.config.updateInterval);
  }

  /**
   * Stop automatic updates
   */
  stop(): void {
    if (this.updateIntervalId) {
      clearInterval(this.updateIntervalId);
      this.updateIntervalId = null;
    }
  }

  /**
   * Get current displayed date
   */
  getCurrentDate(): DisplayDate | null {
    return this.currentDate;
  }

  /**
   * Update location manually
   */
  async updateLocation(location: Location): Promise<void> {
    this.calendar.updateConfig({ location });
    await this.update();
  }

  /**
   * Report moon sighting
   */
  reportMoonSighting(
    hijriYear: number,
    hijriMonth: number,
    status: MoonSightingStatus
  ): void {
    this.calendar.reportMoonSighting(hijriYear, hijriMonth, status);
    this.update();
  }
}

/**
 * Initialize plugin with default configuration
 */
export function initSacredTime(config?: WebPluginConfig): Promise<SacredTimePlugin> {
  const plugin = new SacredTimePlugin(config);
  return plugin.init().then(() => plugin);
}

