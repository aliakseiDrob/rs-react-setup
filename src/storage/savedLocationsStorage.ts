import type { SavedLocation, SavedWeather, Units } from '../types/types';
import { isUnits } from '../utils/units';

export interface PersistedSavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: SavedWeather;
}

export interface SavedLocationsSnapshot {
  version: 1;
  locations: PersistedSavedLocation[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isSavedWeather(value: unknown): value is SavedWeather {
  if (!isRecord(value)) return false;

  return (
    typeof value.tempC === 'number' &&
    Number.isFinite(value.tempC) &&
    typeof value.code === 'number' &&
    Number.isInteger(value.code) &&
    typeof value.fetchedAt === 'number' &&
    Number.isFinite(value.fetchedAt) &&
    value.fetchedAt > 0
  );
}

export function isPersistedSavedLocation(value: unknown): value is PersistedSavedLocation {
  if (!isRecord(value)) return false;

  const hasValidIdentity =
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.latitude === 'number' &&
    Number.isFinite(value.latitude) &&
    !(Math.abs(value.latitude) > 90) &&
    typeof value.longitude === 'number' &&
    Number.isFinite(value.longitude) &&
    !(Math.abs(value.longitude) > 180) &&
    isUnits(value.units);

  if (!hasValidIdentity) return false;
  if (value.weather === undefined) return true;

  return isSavedWeather(value.weather);
}

function toPersistedLocation(location: SavedLocation): PersistedSavedLocation {
  const base: PersistedSavedLocation = {
    id: location.id,
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    units: location.units,
  };

  if (location.weather && isSavedWeather(location.weather)) {
    base.weather = {
      tempC: location.weather.tempC,
      code: location.weather.code,
      fetchedAt: location.weather.fetchedAt,
    };
  }

  return base;
}

export function serializeSavedLocations(locations: SavedLocation[]): SavedLocationsSnapshot {
  return {
    version: 1,
    locations: locations.map((loc) => toPersistedLocation(loc)),
  };
}

export function parseSavedLocations(raw: unknown): SavedLocation[] {
  if (!isRecord(raw) || raw.version !== 1 || !Array.isArray(raw.locations)) {
    return [];
  }

  const seenIds = new Set<string>();
  const result: SavedLocation[] = [];

  for (const item of raw.locations) {
    if (!isPersistedSavedLocation(item) || seenIds.has(item.id)) continue;

    seenIds.add(item.id);
    result.push({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      units: item.units,
      ...(item.weather ? { weather: { ...item.weather } } : {}),
      status: item.weather ? 'success' : 'idle',
    });
  }

  return result;
}
