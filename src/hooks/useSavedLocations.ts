import { useCallback } from 'react';
import type { SavedLocation, SavedWeather, WeatherData } from '../types/types';
import {
  type SavedLocationsAction,
  savedLocationsReducer,
} from '../reducers/savedLocationsReducer';
import { parseSavedLocations, serializeSavedLocations } from '../storage/savedLocationsStorage';
import { toTempC } from '../utils/temperature';
import { useLocalStorage } from './useLocalStorage';

export const SAVED_LOCATIONS_KEY = 'weather-dashboard:saved-locations';

const STORAGE_OPTIONS = {
  parse: parseSavedLocations,
  serialize: serializeSavedLocations,
};

function toSavedLocation(result: WeatherData): SavedLocation {
  return {
    id: crypto.randomUUID(),
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    units: result.units,
    status: 'success',
    weather: {
      tempC: toTempC(result.temperature, result.units),
      code: result.weatherCode,
      fetchedAt: result.fetchedAt,
    },
  };
}

export function useSavedLocations() {
  const [savedLocations, setSavedLocations] = useLocalStorage(
    SAVED_LOCATIONS_KEY,
    [] as SavedLocation[],
    STORAGE_OPTIONS,
  );

  const dispatch = useCallback(
    (action: SavedLocationsAction) => {
      setSavedLocations((prev) => savedLocationsReducer(prev, action));
    },
    [setSavedLocations],
  );

  const add = useCallback(
    (result: WeatherData) => dispatch({ type: 'add', payload: toSavedLocation(result) }),
    [dispatch],
  );

  const remove = useCallback((id: string) => dispatch({ type: 'remove', id }), [dispatch]);

  const refetch = useCallback((id: string) => dispatch({ type: 'refetchStarted', id }), [dispatch]);

  const refetchSucceeded = useCallback(
    (id: string, weather: SavedWeather) => dispatch({ type: 'refetchSucceeded', id, weather }),
    [dispatch],
  );

  const refetchFailed = useCallback(
    (id: string, error: string) => dispatch({ type: 'refetchFailed', id, error }),
    [dispatch],
  );

  return {
    savedLocations,
    add,
    remove,
    refetch,
    refetchSucceeded,
    refetchFailed,
  };
}
