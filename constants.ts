import { RouteStop } from './types';

// Santa starts at UTC+14 (Kiribati) 10:00 UTC Dec 24 is Midnight Dec 25 locally there.
export const SANTA_START_UTC_MONTH = 11; // December (0-indexed)
export const SANTA_START_UTC_DAY = 24;
export const SANTA_START_UTC_HOUR = 10; 

// Stop duration fixed at 3 minutes per user request
export const STOP_DURATION = 3 * 60 * 1000; 

export const MUSIC_URL = "https://cdn.pixabay.com/audio/2022/11/22/audio_febc508520.mp3";
export const SFX_COUNTDOWN = "https://cdn.pixabay.com/audio/2024/01/15/audio_142a4d3278.mp3";
export const SFX_TAKEOFF = "https://cdn.pixabay.com/audio/2022/03/10/audio_c8c8a73467.mp3";

export const CHRISTMAS_JOKES = [
  "What do you call a snowman with a six pack? An abdominal snowman.",
  "Why does Santa go down the chimney? Because it soots him!",
  "What do elves learn in school? The Elf-abet.",
  "What do you call a broke Santa? Saint Nickel-less.",
  "What kind of motorcycle does Santa ride? A Holly Davidson.",
  "Who is Santa's favorite singer? Elf-is Presley.",
  "What falls but never breaks? Nightfall. What breaks but never falls? Daybreak.",
  "What do you call a reindeer who is rude? Rude-olph."
];

export const SANTA_TIPS = [
  "Santa travels at 1,800 miles per second!",
  "Make sure to leave out carrots for the reindeer.",
  "Santa's sleigh is powered by Christmas Spirit and advanced anti-gravity.",
  "The elves are monitoring weather conditions globally.",
  "Don't forget to brush your teeth before bed!",
  "Santa visits over 100 countries in one night."
];

// High-density route covering major timezones.
// Timings designed for 5-7 min short hops and 15-20 min long hauls.
export const ROUTE_STOPS: RouteStop[] = [
  // --- UTC+14 (Starts 10:00 UTC) ---
  { id: 'kiritimati', name: 'Kiritimati', region: 'Christmas Island', lat: 1.8709, lng: -157.3632, arrivalUTC: '2024-12-24T10:00:00Z', population: 7000, presentsDelivered: 7000 },
  
  // --- UTC+13 (10:15 - 11:00 UTC) ---
  { id: 'nukualofa', name: "Nuku'alofa", region: 'Tonga', lat: -21.1393, lng: -175.2049, arrivalUTC: '2024-12-24T10:20:00Z', population: 24500, presentsDelivered: 31500 },
  { id: 'apia', name: 'Apia', region: 'Samoa', lat: -13.8370, lng: -171.7599, arrivalUTC: '2024-12-24T10:45:00Z', population: 37000, presentsDelivered: 68500 },

  // --- UTC+12 (11:00 - 12:00 UTC) ---
  { id: 'auckland', name: 'Auckland', region: 'New Zealand', lat: -36.8509, lng: 174.7645, arrivalUTC: '2024-12-24T11:10:00Z', population: 1600000, presentsDelivered: 1668500 },
  { id: 'suva', name: 'Suva', region: 'Fiji', lat: -18.1278, lng: 178.4415, arrivalUTC: '2024-12-24T11:50:00Z', population: 88000, presentsDelivered: 1756500 },

  // --- UTC+11 (12:00 - 13:00 UTC) ---
  { id: 'noumea', name: 'Nouméa', region: 'New Caledonia', lat: -22.2711, lng: 166.4416, arrivalUTC: '2024-12-24T12:15:00Z', population: 94000, presentsDelivered: 1850500 },
  { id: 'magadan', name: 'Magadan', region: 'Russia', lat: 59.5667, lng: 150.8000, arrivalUTC: '2024-12-24T12:50:00Z', population: 92000, presentsDelivered: 1942500 },

  // --- UTC+10 (13:00 - 14:00 UTC) ---
  { id: 'sydney', name: 'Sydney', region: 'Australia', lat: -33.8688, lng: 151.2093, arrivalUTC: '2024-12-24T13:10:00Z', population: 5300000, presentsDelivered: 7242500 },
  { id: 'brisbane', name: 'Brisbane', region: 'Australia', lat: -27.4698, lng: 153.0251, arrivalUTC: '2024-12-24T13:45:00Z', population: 2300000, presentsDelivered: 9542500 },

  // --- UTC+9 (14:00 - 15:00 UTC) ---
  { id: 'tokyo', name: 'Tokyo', region: 'Japan', lat: 35.6762, lng: 139.6503, arrivalUTC: '2024-12-24T14:15:00Z', population: 14000000, presentsDelivered: 23542500 },
  { id: 'seoul', name: 'Seoul', region: 'South Korea', lat: 37.5665, lng: 126.9780, arrivalUTC: '2024-12-24T14:50:00Z', population: 9700000, presentsDelivered: 33242500 },

  // --- UTC+8 (15:00 - 16:00 UTC) ---
  { id: 'shanghai', name: 'Shanghai', region: 'China', lat: 31.2304, lng: 121.4737, arrivalUTC: '2024-12-24T15:15:00Z', population: 26000000, presentsDelivered: 59242500 },
  { id: 'manila', name: 'Manila', region: 'Philippines', lat: 14.5995, lng: 120.9842, arrivalUTC: '2024-12-24T15:50:00Z', population: 1800000, presentsDelivered: 61042500 },

  // --- UTC+7 (16:00 - 17:00 UTC) ---
  { id: 'jakarta', name: 'Jakarta', region: 'Indonesia', lat: -6.2088, lng: 106.8456, arrivalUTC: '2024-12-24T16:20:00Z', population: 10000000, presentsDelivered: 71042500 },
  { id: 'bangkok', name: 'Bangkok', region: 'Thailand', lat: 13.7563, lng: 100.5018, arrivalUTC: '2024-12-24T16:50:00Z', population: 8200000, presentsDelivered: 79242500 },

  // --- UTC+6 (17:00 - 18:00 UTC) ---
  { id: 'dhaka', name: 'Dhaka', region: 'Bangladesh', lat: 23.8103, lng: 90.4125, arrivalUTC: '2024-12-24T17:30:00Z', population: 21000000, presentsDelivered: 100242500 },

  // --- UTC+5.5 (17:30 - 18:30 UTC) ---
  { id: 'mumbai', name: 'Mumbai', region: 'India', lat: 19.0760, lng: 72.8777, arrivalUTC: '2024-12-24T18:00:00Z', population: 20000000, presentsDelivered: 120242500 },
  { id: 'new-delhi', name: 'New Delhi', region: 'India', lat: 28.6139, lng: 77.2090, arrivalUTC: '2024-12-24T18:20:00Z', population: 30000000, presentsDelivered: 150242500 },

  // --- UTC+4 (19:00 - 20:00 UTC) ---
  { id: 'dubai', name: 'Dubai', region: 'UAE', lat: 25.2048, lng: 55.2708, arrivalUTC: '2024-12-24T19:30:00Z', population: 3100000, presentsDelivered: 153342500 },

  // --- UTC+3 (20:00 - 21:00 UTC) ---
  { id: 'moscow', name: 'Moscow', region: 'Russia', lat: 55.7558, lng: 37.6173, arrivalUTC: '2024-12-24T20:30:00Z', population: 12000000, presentsDelivered: 165342500 },
  { id: 'istanbul', name: 'Istanbul', region: 'Turkey', lat: 41.0082, lng: 28.9784, arrivalUTC: '2024-12-24T20:50:00Z', population: 15000000, presentsDelivered: 180342500 },

  // --- UTC+2 (21:00 - 22:00 UTC) ---
  { id: 'athens', name: 'Athens', region: 'Greece', lat: 37.9838, lng: 23.7275, arrivalUTC: '2024-12-24T21:15:00Z', population: 664000, presentsDelivered: 181006500 },
  { id: 'cairo', name: 'Cairo', region: 'Egypt', lat: 30.0444, lng: 31.2357, arrivalUTC: '2024-12-24T21:45:00Z', population: 9500000, presentsDelivered: 190506500 },

  // --- UTC+1 (22:00 - 23:00 UTC) ---
  { id: 'paris', name: 'Paris', region: 'France', lat: 48.8566, lng: 2.3522, arrivalUTC: '2024-12-24T22:15:00Z', population: 2100000, presentsDelivered: 192606500 },
  { id: 'berlin', name: 'Berlin', region: 'Germany', lat: 52.5200, lng: 13.4050, arrivalUTC: '2024-12-24T22:40:00Z', population: 3600000, presentsDelivered: 196206500 },

  // --- UTC+0 (23:00 - 00:00 UTC) ---
  { id: 'london', name: 'London', region: 'UK', lat: 51.5074, lng: -0.1278, arrivalUTC: '2024-12-24T23:30:00Z', population: 9000000, presentsDelivered: 205206500 },

  // --- UTC-3 (02:00 - 03:00 UTC) ---
  { id: 'rio', name: 'Rio de Janeiro', region: 'Brazil', lat: -22.9068, lng: -43.1729, arrivalUTC: '2024-12-25T02:30:00Z', population: 6700000, presentsDelivered: 211906500 },

  // --- UTC-5 (04:00 - 05:00 UTC) ---
  { id: 'new-york', name: 'New York City', region: 'USA', lat: 40.7128, lng: -74.0060, arrivalUTC: '2024-12-25T04:30:00Z', population: 8400000, presentsDelivered: 220306500 },

  // --- UTC-6 (05:00 - 06:00 UTC) ---
  { id: 'chicago', name: 'Chicago', region: 'USA', lat: 41.8781, lng: -87.6298, arrivalUTC: '2024-12-25T05:30:00Z', population: 2700000, presentsDelivered: 223006500 },

  // --- UTC-7 (06:00 - 07:00 UTC) ---
  { id: 'denver', name: 'Denver', region: 'USA', lat: 39.7392, lng: -104.9903, arrivalUTC: '2024-12-25T06:30:00Z', population: 715000, presentsDelivered: 223721500 },

  // --- UTC-8 (07:00 - 08:00 UTC) ---
  { id: 'los-angeles', name: 'Los Angeles', region: 'USA', lat: 34.0522, lng: -118.2437, arrivalUTC: '2024-12-25T07:30:00Z', population: 3900000, presentsDelivered: 227621500 },

  // --- UTC-10 (09:00 - 10:00 UTC) ---
  { id: 'honolulu', name: 'Honolulu', region: 'USA', lat: 21.3069, lng: -157.8583, arrivalUTC: '2024-12-25T09:30:00Z', population: 350000, presentsDelivered: 227971500 },
];
