import { describe, expect, it } from 'vitest';
import type { SavedLocation } from '../types/types';
import {
  isPersistedSavedLocation,
  isSavedWeather,
  parseSavedLocations,
  serializeSavedLocations,
} from './savedLocationsStorage';

const validWeather = { tempC: 18.5, code: 2, fetchedAt: 1700000000000 };

const validPersisted = {
  id: 'loc-1',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric' as const,
};

describe('isSavedWeather', () => {
  it('accepts valid SavedWeather objects', () => {
    expect(isSavedWeather(validWeather)).toBe(true);
  });

  it('rejects non-records and invalid fields', () => {
    expect(isSavedWeather(null)).toBe(false);
    expect(isSavedWeather([])).toBe(false);
    expect(isSavedWeather({ ...validWeather, tempC: Number.NaN })).toBe(false);
    expect(isSavedWeather({ ...validWeather, code: 1.5 })).toBe(false);
    expect(isSavedWeather({ ...validWeather, fetchedAt: 0 })).toBe(false);
  });
});

describe('isPersistedSavedLocation', () => {
  it('accepts valid location with or without weather', () => {
    expect(isPersistedSavedLocation(validPersisted)).toBe(true);
    expect(isPersistedSavedLocation({ ...validPersisted, weather: validWeather })).toBe(true);
  });

  it('rejects invalid identity, coordinates, units, or weather', () => {
    expect(isPersistedSavedLocation(null)).toBe(false);
    expect(isPersistedSavedLocation({ ...validPersisted, id: '   ' })).toBe(false);
    expect(isPersistedSavedLocation({ ...validPersisted, name: '' })).toBe(false);
    expect(isPersistedSavedLocation({ ...validPersisted, latitude: 91 })).toBe(false);
    expect(isPersistedSavedLocation({ ...validPersisted, longitude: -181 })).toBe(false);
    expect(isPersistedSavedLocation({ ...validPersisted, units: 'kelvin' })).toBe(false);
    expect(isPersistedSavedLocation({ ...validPersisted, weather: {} })).toBe(false);
  });
});

describe('serializeSavedLocations', () => {
  it('creates version 1 snapshot stripping runtime status and error', () => {
    const locations: SavedLocation[] = [
      {
        ...validPersisted,
        status: 'error',
        error: 'Timeout',
        weather: validWeather,
      },
      {
        id: 'loc-2',
        name: 'Minsk',
        latitude: 53.9,
        longitude: 27.57,
        units: 'imperial',
        status: 'loading',
      },
    ];

    expect(serializeSavedLocations(locations)).toEqual({
      version: 1,
      locations: [
        { ...validPersisted, weather: validWeather },
        {
          id: 'loc-2',
          name: 'Minsk',
          latitude: 53.9,
          longitude: 27.57,
          units: 'imperial',
        },
      ],
    });
  });
});

describe('parseSavedLocations — invalid snapshots', () => {
  it('returns empty array when snapshot structure or version is invalid', () => {
    expect(parseSavedLocations(null)).toEqual([]);
    expect(parseSavedLocations({ version: 2, locations: [] })).toEqual([]);
    expect(parseSavedLocations({ version: 1, locations: 'bad' })).toEqual([]);
  });
});

describe('parseSavedLocations — valid restoration and filtering', () => {
  it('restores status, deduplicates ids, and skips invalid entries', () => {
    const raw = {
      version: 1,
      locations: [
        { ...validPersisted, weather: validWeather },
        { ...validPersisted, name: 'Duplicate Berlin' },
        {
          id: 'loc-2',
          name: 'Minsk',
          latitude: 53.9,
          longitude: 27.57,
          units: 'imperial',
        },
        {
          id: 'bad',
          name: 'InvalidCoords',
          latitude: 200,
          longitude: 0,
          units: 'metric',
        },
      ],
    };

    expect(parseSavedLocations(raw)).toEqual([
      { ...validPersisted, weather: validWeather, status: 'success' },
      {
        id: 'loc-2',
        name: 'Minsk',
        latitude: 53.9,
        longitude: 27.57,
        units: 'imperial',
        status: 'idle',
      },
    ]);
  });
});
