import { declination, KEY_DAYS, sunriseAzimuth } from '../../core/astro/sun';
import { sites } from './config';

export const markers = [853, 1248, 1643];
const groupSite = sites.find((s) => s.name === 'Uaxactún');
if (!groupSite) throw new Error('Missing Uaxactún site');
export const latitude = groupSite.lat;
const bearing = (day: number) => sunriseAzimuth(latitude, declination(day)) ?? 90;
const north = bearing(KEY_DAYS.juneSolstice);
const center = bearing(KEY_DAYS.marchEquinox);
const south = bearing(KEY_DAYS.decemberSolstice);

// The oblique plan exaggerates separation. Anchor the ray to three modeled
// sunrise directions, not to surveyed bearings of the buildings.
export function plazaPosition(day: number) {
  const angle = bearing(day);
  return markers[1] + (395 * (angle - center)) / (angle < center ? center - north : south - center);
}
export function buildingAt(position: number) {
  return markers.findIndex((x, i) => Math.abs(position - x) < (i === 1 ? 106 : 82));
}
