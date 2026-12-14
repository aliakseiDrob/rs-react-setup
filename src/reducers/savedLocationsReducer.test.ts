import { describe, expect, it } from 'vitest';
import type { SavedLocation, SavedWeather } from '../types/types';
import { savedLocationsReducer } from './savedLocationsReducer';

function createLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: 'loc-1',
    name: 'Berlin',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric',
    status: 'idle',
    ...overrides,
  };
}

describe('savedLocationsReducer — add and remove', () => {
  it('adds a new location to the end of the list without mutating state', () => {
    const initial = [createLocation({ id: 'loc-1', name: 'Berlin' })];
    const added = createLocation({ id: 'loc-2', name: 'Minsk' });

    const next = savedLocationsReducer(initial, { type: 'add', payload: added });

    expect(next).toEqual([initial[0], added]);
    expect(initial).toHaveLength(1);
  });

  it('removes only the location with matching id', () => {
    const first = createLocation({ id: 'loc-1', name: 'Berlin' });
    const second = createLocation({ id: 'loc-2', name: 'Minsk' });

    const next = savedLocationsReducer([first, second], {
      type: 'remove',
      id: 'loc-1',
    });

    expect(next).toEqual([second]);
  });
});

describe('savedLocationsReducer — refetchStarted', () => {
  it('sets status to loading and clears previous error on refetchStarted', () => {
    const target = createLocation({
      id: 'loc-1',
      status: 'error',
      error: 'Network error',
    });
    const other = createLocation({ id: 'loc-2', status: 'idle' });

    const next = savedLocationsReducer([target, other], {
      type: 'refetchStarted',
      id: 'loc-1',
    });

    expect(next[0]).toEqual({
      ...target,
      status: 'loading',
      error: undefined,
    });
    expect(next[1]).toBe(other);
  });
});

describe('savedLocationsReducer — refetchSucceeded', () => {
  it('updates weather, sets status to success, and clears error on refetchSucceeded', () => {
    const weather: SavedWeather = {
      tempC: 19.5,
      code: 2,
      fetchedAt: 1700000000000,
    };
    const target = createLocation({
      id: 'loc-1',
      status: 'loading',
      error: 'Old error',
    });

    const next = savedLocationsReducer([target], {
      type: 'refetchSucceeded',
      id: 'loc-1',
      weather,
    });

    expect(next[0]).toEqual({
      ...target,
      weather,
      status: 'success',
      error: undefined,
    });
  });
});

describe('savedLocationsReducer — refetchFailed', () => {
  it('sets status to error and stores error message on refetchFailed', () => {
    const cachedWeather: SavedWeather = {
      tempC: 12,
      code: 3,
      fetchedAt: 1700000000000,
    };
    const target = createLocation({
      id: 'loc-1',
      status: 'loading',
      weather: cachedWeather,
    });

    const next = savedLocationsReducer([target], {
      type: 'refetchFailed',
      id: 'loc-1',
      error: 'Forecast unavailable',
    });

    expect(next[0]).toEqual({
      ...target,
      status: 'error',
      error: 'Forecast unavailable',
    });
  });
});
