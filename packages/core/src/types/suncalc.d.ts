declare module 'suncalc' {
  export interface SunTimes {
    sunrise: Date;
    sunset: Date;
    solarNoon: Date;
    nadir: Date;
    sunriseEnd: Date;
    sunsetStart: Date;
    dawn: Date;
    dusk: Date;
    nauticalDawn: Date;
    nauticalDusk: Date;
    nightEnd: Date;
    night: Date;
    goldenHourEnd: Date;
    goldenHour: Date;
  }

  export function getTimes(
    date: Date,
    latitude: number,
    longitude: number
  ): SunTimes;

  export function getPosition(
    date: Date,
    latitude: number,
    longitude: number
  ): {
    altitude: number;
    azimuth: number;
  };

  export function getMoonPosition(
    date: Date,
    latitude: number,
    longitude: number
  ): {
    altitude: number;
    azimuth: number;
    distance: number;
    parallacticAngle: number;
  };

  export function getMoonIllumination(date: Date): {
    fraction: number;
    phase: number;
    angle: number;
  };
}

