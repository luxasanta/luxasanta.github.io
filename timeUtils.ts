
import { AppMode, SantaState, RouteStop } from '../types';
import { ROUTE_STOPS, SANTA_START_UTC_MONTH, SANTA_START_UTC_DAY, SANTA_START_UTC_HOUR, STOP_DURATION } from '../constants';

// Helper to get current UTC date
export const getCurrentTime = () => new Date();

export const getAppMode = (now: Date): AppMode => {
  const currentYear = now.getUTCFullYear();
  const startOfTracking = new Date(Date.UTC(currentYear, SANTA_START_UTC_MONTH, SANTA_START_UTC_DAY, SANTA_START_UTC_HOUR, 0, 0)); 
  const endOfTracking = new Date(Date.UTC(currentYear, SANTA_START_UTC_MONTH, 25, 12, 0, 0)); // Dec 25 12:00 UTC (Approx end)

  if (now < startOfTracking) {
    return AppMode.COUNTDOWN;
  } else if (now > endOfTracking) {
    return AppMode.POST_FLIGHT;
  } else {
    return AppMode.TRACKING;
  }
};

export const calculateCountdown = (now: Date, overrideTarget?: Date) => {
  const currentYear = now.getUTCFullYear();
  
  let target: Date;

  if (overrideTarget) {
      target = overrideTarget;
  } else {
      // Target: Dec 24th 10:00 UTC (Kiribati Midnight)
      target = new Date(Date.UTC(currentYear, SANTA_START_UTC_MONTH, SANTA_START_UTC_DAY, SANTA_START_UTC_HOUR, 0, 0));
      
      // If we are past the tracking period (e.g., Dec 26th), count down to NEXT year
      const endOfTracking = new Date(Date.UTC(currentYear, SANTA_START_UTC_MONTH, 25, 12, 0, 0));
      if (now > endOfTracking) {
        target = new Date(Date.UTC(currentYear + 1, SANTA_START_UTC_MONTH, SANTA_START_UTC_DAY, SANTA_START_UTC_HOUR, 0, 0));
      }
  }

  let diff = target.getTime() - now.getTime();
  
  // If negative (meaning we are currently IN the tracking window), return 0
  if (diff < 0) {
     return { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  const totalSeconds = Math.floor(diff / 1000);

  return { days, hours, minutes, seconds, totalSeconds };
};

export const formatDuration = (ms: number): string => {
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    return `${minutes}m ${seconds}s`;
};

// Linear interpolation with stop duration logic
export const getSantaPosition = (now: Date, customStops?: RouteStop[]): SantaState & { timeToNextStop: number; timeToDepart: number; segmentProgress: number } => {
    const currentYear = now.getUTCFullYear();
    let stops: any[] = [];

    if (customStops && customStops.length > 0) {
        stops = customStops.map(s => ({ ...s, arrivalTime: new Date(s.arrivalUTC).getTime() }));
    } else {
        stops = ROUTE_STOPS.map(s => {
            const date = new Date(s.arrivalUTC);
            date.setUTCFullYear(currentYear);
            return { ...s, arrivalTime: date.getTime() };
        });
    }

    const nowTime = now.getTime();

    // Find where we are in the sequence
    let lastStopIndex = -1;
    for (let i = 0; i < stops.length; i++) {
        if (nowTime >= stops[i].arrivalTime) {
            lastStopIndex = i;
        } else {
            break;
        }
    }

    const lastStop = lastStopIndex >= 0 ? stops[lastStopIndex] : null;
    const nextStop = lastStopIndex < stops.length - 1 ? stops[lastStopIndex + 1] : null;

    let lat = 90;
    let lng = 0;
    let presents = 0;
    let status: SantaState['status'] = 'FLYING';
    let timeToNextStop = 0;
    let timeToDepart = 0;
    let segmentProgress = 0; // 0 to 100

    if (lastStop) {
        const timeSinceArrival = nowTime - lastStop.arrivalTime;
        
        // Calculate base presents delivered up to this point (sum of previous stops)
        // Note: In our constant, `presentsDelivered` is the cumulative total AFTER the stop.
        // So previous stop's cumulative is the starting point.
        let basePresents = 0;
        if (lastStopIndex > 0) {
            basePresents = stops[lastStopIndex - 1].presentsDelivered;
        }
        
        // Are we still delivering at the current stop?
        if (timeSinceArrival < STOP_DURATION) {
            status = 'DELIVERING';
            timeToDepart = STOP_DURATION - timeSinceArrival;
            
            // Delivery progress 0-100
            segmentProgress = (timeSinceArrival / STOP_DURATION) * 100;

            // DELIVERING PHASE LOGIC
            // Rate is population based
            const currentStopDeliveryProgress = timeSinceArrival / STOP_DURATION; // 0 to 1
            
            // Easing for delivery (slower start, fast middle, slow end)
            const easedProgress = currentStopDeliveryProgress < 0.5 
                ? 2 * currentStopDeliveryProgress * currentStopDeliveryProgress 
                : -1 + (4 - 2 * currentStopDeliveryProgress) * currentStopDeliveryProgress;

            const presentsThisStop = Math.floor(lastStop.population * easedProgress);
            presents = basePresents + presentsThisStop;
            
            // Movement: Jitter around the city
            lat = lastStop.lat + (Math.sin(nowTime / 500) * 0.02);
            lng = lastStop.lng + (Math.cos(nowTime / 500) * 0.02);

        } else {
            // We have departed the last stop
            if (nextStop) {
                status = 'FLYING';
                
                const departureTime = lastStop.arrivalTime + STOP_DURATION;
                const totalFlightTime = nextStop.arrivalTime - departureTime;
                const timeElapsedFlight = nowTime - departureTime;
                
                timeToNextStop = nextStop.arrivalTime - nowTime;
                
                if (timeElapsedFlight > 0 && totalFlightTime > 0) {
                     const progress = Math.min(1, timeElapsedFlight / totalFlightTime);
                     segmentProgress = progress * 100;
                     
                     // Shortest path Longitude Interpolation
                     let startLng = lastStop.lng;
                     let endLng = nextStop.lng;
                     
                     // If distance is greater than 180, wrap around
                     if (endLng - startLng > 180) {
                         startLng += 360;
                     } else if (endLng - startLng < -180) {
                         startLng -= 360;
                     }
                     
                     // If distance is very large (ocean crossing), wrap other way if shorter? 
                     // The logic above handles basic wrapping.
                     
                     // Linear interpolation for now, can use Great Circle in future
                     lat = lastStop.lat + (nextStop.lat - lastStop.lat) * progress;
                     lng = startLng + (endLng - startLng) * progress;
                     
                     // Normalize lng
                     if (lng > 180) lng -= 360;
                     if (lng < -180) lng += 360;

                     // Presents don't increase during flight, they stay at last completed stop amount
                     // plus maybe slight jitter for "dropped" presents if desired, but let's keep it accurate
                     presents = lastStop.presentsDelivered + (lastStop.population); 
                } else {
                    // Just finished delivery, about to fly
                    lat = lastStop.lat;
                    lng = lastStop.lng;
                    presents = lastStop.presentsDelivered; // Should include current stop
                    segmentProgress = 0;
                }
            } else {
                // End of route
                status = 'COMPLETED';
                lat = lastStop.lat;
                lng = lastStop.lng;
                presents = lastStop.presentsDelivered;
                segmentProgress = 100;
            }
        }
    } else if (nextStop) {
        // Before first stop (Takeoff phase)
        status = 'TAKEOFF';
        timeToNextStop = nextStop.arrivalTime - nowTime;
        
        // Calculate start time (1 hour before first stop)
        const startFlightTime = stops[0].arrivalTime - (60 * 60 * 1000);
        const totalSegmentTime = nextStop.arrivalTime - startFlightTime;
        const timeElapsed = nowTime - startFlightTime;
        
        if (timeElapsed > 0 && totalSegmentTime > 0) {
            const progress = Math.max(0, Math.min(1, timeElapsed / totalSegmentTime));
            segmentProgress = progress * 100;
            
            lat = 90 + (nextStop.lat - 90) * progress;
            let targetLng = nextStop.lng;
            
            // Simple lerp from 0 to target
            lng = 0 + (targetLng - 0) * progress;
            
            presents = 0;
        } else {
            // Before takeoff time
            lat = 90;
            lng = 0;
            presents = 0;
            segmentProgress = 0;
        }
    }
    
    // Safety check to ensure presents never go down or become NaN if math fails
    if (isNaN(presents) || !isFinite(presents) || presents < 0) presents = 0;

    // Critical Safety Checks for Coordinates to prevent Map Crashes
    if (isNaN(lat) || !isFinite(lat)) lat = 90;
    if (isNaN(lng) || !isFinite(lng)) lng = 0;

    // Clamp Latitude
    lat = Math.max(-90, Math.min(90, lat));
    // Normalize Longitude
    lng = ((lng + 180) % 360 + 360) % 360 - 180;

    return {
        currentLocation: { lat, lng },
        lastStop,
        nextStop,
        presentsDelivered: Math.floor(presents),
        distanceTravelled: presents * 0.01, 
        status,
        timeToNextStop,
        timeToDepart,
        segmentProgress
    };
}

export const formatTimeInZone = (date: Date, timeZone: string) => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    }).format(date);
  } catch (e) {
    return date.toLocaleTimeString();
  }
};
