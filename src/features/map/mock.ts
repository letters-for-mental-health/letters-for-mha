// Sample clubs for `npm run dev` without VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Callers only
// import this behind import.meta.env.DEV, so it never reaches a production page. Real data: nlmha_clubs_public.
import type { Club } from './data';

const rows: [string, string, string, string, number | null, number | null, number][] = [
  ['Letters Club', 'Lincoln High School', 'San Jose', 'CA', 37.34, -121.89, 42],
  ['Mental Health Letters', 'Roosevelt High School', 'Fresno', 'CA', 36.74, -119.79, 18],
  ['Dear Future Me Club', 'Washington High School', 'Los Angeles', 'CA', 34.05, -118.24, 65],
  ['Write for Wellness', 'Mission Bay High School', 'San Diego', 'CA', 32.72, -117.16, 27],
  ['Letters Club', 'Westlake High School', 'Austin', 'TX', 30.27, -97.74, 31],
  ['Hope Letters', 'Jefferson High School', 'Houston', 'TX', 29.76, -95.37, 24],
  ['Letters Club', 'Plano East High School', 'Plano', 'TX', 33.02, -96.7, 12],
  ['Mindful Letters', 'Brooklyn Tech High School', 'Brooklyn', 'NY', 40.69, -73.98, 48],
  ['Letters Club', 'Ithaca High School', 'Ithaca', 'NY', 42.44, -76.5, 9],
  ['Letters for Change', 'Lane Tech High School', 'Chicago', 'IL', 41.95, -87.69, 22],
  ['Letters Club', 'Garfield High School', 'Seattle', 'WA', 47.61, -122.33, 19],
  ['Letters Club', 'Lincoln High School', 'Portland', 'OR', 45.52, -122.68, 11],
  ['Write Your Mind', 'East High School', 'Denver', 'CO', 39.74, -104.99, 16],
  ['Letters Club', 'Central High School', 'Phoenix', 'AZ', 33.45, -112.07, 14],
  ['Letters Club', 'Grady High School', 'Atlanta', 'GA', 33.75, -84.39, 21],
  ['Mental Health Matters', 'Coral Gables High School', 'Miami', 'FL', 25.76, -80.19, 26],
  ['Letters Club', 'Plant High School', 'Tampa', 'FL', 27.95, -82.46, 8],
  ['Letters Club', 'Boston Latin School', 'Boston', 'MA', 42.36, -71.06, 33],
  ['Letters Club', 'Central High School', 'Philadelphia', 'PA', 39.95, -75.17, 17],
  ['Letters Club', 'Thomas Jefferson High School', 'Alexandria', 'VA', 38.82, -77.17, 29],
  ['Wellness Writers', 'Enloe High School', 'Raleigh', 'NC', 35.78, -78.64, 13],
  ['Letters Club', 'Walnut Hills High School', 'Cincinnati', 'OH', 39.1, -84.51, 10],
  ['Letters Club', 'Edina High School', 'Edina', 'MN', 44.89, -93.35, 15],
  ['Letters Club', 'Skyline High School', 'Salt Lake City', 'UT', 40.76, -111.89, 7],
  ['Letters Club', 'Kalani High School', 'Honolulu', 'HI', 21.31, -157.86, 6],
  ['Letters Club', 'West Anchorage High School', 'Anchorage', 'AK', 61.22, -149.9, 5],
  ['Letters Club', 'Hume-Fogg Academic', 'Nashville', 'TN', null, null, 11],
  ['Letters Club', 'Ann Arbor Pioneer High School', 'Ann Arbor', 'MI', 42.28, -83.74, 20],
];

export const MOCK_CLUBS: Club[] = rows.map(([name, school, city, state, lat, lng, member_count], i) => ({
  id: `mock-${i}`,
  name,
  school,
  city,
  state,
  lat,
  lng,
  member_count,
}));

export const MOCK_HIGHLIGHT = {
  name: 'Letters Club',
  school: 'Lincoln High School',
  city: 'San Jose',
  state: 'CA',
  photo_path: null as string | null,
  week_of: '2026-09-28',
};
