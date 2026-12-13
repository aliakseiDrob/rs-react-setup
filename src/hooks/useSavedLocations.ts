import { useCallback, useReducer } from 'react';
import type { SavedLocation, WeatherData } from '../types/types';
import type { SavedWeather } from '../types/types';
import { savedLocationsReducer } from '../reducers/savedLocationsReducer';
import { toTempC } from '../utils/temperature';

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
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, []);

  const add = useCallback((result: WeatherData) => {
    dispatch({ type: 'add', payload: toSavedLocation(result) });
  }, []);

  const remove = useCallback((id: string) => {
    dispatch({ type: 'remove', id });
  }, []);

  const refetch = useCallback((id: string) => {
    dispatch({ type: 'refetchStarted', id });
  }, []);

  const refetchSucceeded = useCallback((id: string, weather: SavedWeather) => {
    dispatch({ type: 'refetchSucceeded', id, weather });
  }, []);

  const refetchFailed = useCallback((id: string, message: string) => {
    dispatch({ type: 'refetchFailed', id, error: message });
  }, []);

  return {
    savedLocations,
    add,
    remove,
    refetch,
    refetchSucceeded,
    refetchFailed,
  };
}
