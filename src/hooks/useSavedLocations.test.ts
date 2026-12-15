import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WeatherData } from '../types/types';
import { SAVED_LOCATIONS_KEY, useSavedLocations } from './useSavedLocations';

const sampleWeather: WeatherData = {
  name: 'New York',
  country: 'USA',
  latitude: 40.71,
  longitude: -74.01,
  temperature: 68,
  weatherCode: 1,
  units: 'imperial',
  fetchedAt: 1700000000000,
};

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(crypto, 'randomUUID').mockReturnValue('00000000-0000-0000-0000-000000000001');
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useSavedLocations — add and remove', () => {
  it('adds location with converted Celsius temperature and persists to localStorage', () => {
    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.savedLocations).toEqual([]);

    act(() => {
      result.current.add(sampleWeather);
    });

    expect(result.current.savedLocations).toEqual([
      {
        id: '00000000-0000-0000-0000-000000000001',
        name: 'New York',
        latitude: 40.71,
        longitude: -74.01,
        units: 'imperial',
        status: 'success',
        weather: {
          tempC: 20,
          code: 1,
          fetchedAt: 1700000000000,
        },
      },
    ]);
    expect(localStorage.getItem(SAVED_LOCATIONS_KEY)).toContain('New York');
  });

  it('removes location by id', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.add(sampleWeather);
    });
    act(() => {
      result.current.remove('00000000-0000-0000-0000-000000000001');
    });

    expect(result.current.savedLocations).toEqual([]);
  });
});

describe('useSavedLocations — refetch lifecycle', () => {
  it('transitions status through loading to success with updated weather', () => {
    const { result } = renderHook(() => useSavedLocations());
    const id = '00000000-0000-0000-0000-000000000001';

    act(() => {
      result.current.add(sampleWeather);
    });
    act(() => {
      result.current.refetch(id);
    });
    expect(result.current.savedLocations[0].status).toBe('loading');

    act(() => {
      result.current.refetchSucceeded(id, {
        tempC: 25,
        code: 0,
        fetchedAt: 1700000005000,
      });
    });

    expect(result.current.savedLocations[0]).toMatchObject({
      status: 'success',
      weather: { tempC: 25, code: 0, fetchedAt: 1700000005000 },
    });
  });

  it('sets status to error and preserves cached weather on refetchFailed', () => {
    const { result } = renderHook(() => useSavedLocations());
    const id = '00000000-0000-0000-0000-000000000001';

    act(() => {
      result.current.add(sampleWeather);
      result.current.refetch(id);
      result.current.refetchFailed(id, 'Network timeout');
    });

    expect(result.current.savedLocations[0]).toMatchObject({
      status: 'error',
      error: 'Network timeout',
      weather: { tempC: 20, code: 1, fetchedAt: 1700000000000 },
    });
  });
});
