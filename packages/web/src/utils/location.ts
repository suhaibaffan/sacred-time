import { Location } from '@sacred-time/core';

/**
 * Get user's location using browser Geolocation API
 */
export function getUserLocation(): Promise<Location> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      (error) => {
        reject(new Error(`Geolocation error: ${error.message}`));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  });
}

/**
 * Get approximate location based on IP (fallback)
 * This is a simplified version - in production, you might want to use a service
 */
export async function getLocationFromIP(): Promise<Location | null> {
  try {
    // Using a free IP geolocation service
    const response = await fetch('https://ipapi.co/json/');
    const data = await response.json();
    
    if (data.latitude && data.longitude) {
      return {
        latitude: data.latitude,
        longitude: data.longitude
      };
    }
    return null;
  } catch (error) {
    console.warn('Failed to get location from IP:', error);
    return null;
  }
}

/**
 * Try to get location with fallbacks
 */
export async function detectLocation(): Promise<Location> {
  // Try browser geolocation first
  try {
    return await getUserLocation();
  } catch (error) {
    console.warn('Browser geolocation failed, trying IP-based detection:', error);
    
    // Fallback to IP-based location
    const ipLocation = await getLocationFromIP();
    if (ipLocation) {
      return ipLocation;
    }
    
    // Final fallback: default to Makkah
    console.warn('Location detection failed, using default location (Makkah)');
    return {
      latitude: 21.3891,
      longitude: 39.8579
    };
  }
}

