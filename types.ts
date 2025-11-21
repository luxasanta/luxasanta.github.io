
export interface RouteStop {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  arrivalUTC: string; // ISO date string for Dec 24th/25th of current year
  population: number; // Used for real-time present delivery calculation
  presentsDelivered: number; // Cumulative total AFTER this stop
}

export interface SantaState {
  currentLocation: { lat: number; lng: number };
  nextStop: RouteStop | null;
  lastStop: RouteStop | null;
  presentsDelivered: number;
  distanceTravelled: number; // km
  status: 'IDLE' | 'TAKEOFF' | 'FLYING' | 'DELIVERING' | 'COMPLETED';
}

export enum AppMode {
  COUNTDOWN = 'COUNTDOWN',
  TRACKING = 'TRACKING',
  POST_FLIGHT = 'POST_FLIGHT'
}
