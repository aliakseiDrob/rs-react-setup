import { useEffect } from 'react';
import type { SavedLocation, SavedWeather } from '../types/types';
import { fetchWeatherByCoords } from '../api/weather-api';
import { toTempC } from '../utils/temperature';

interface UseSavedLocationFetchParams {
  location: SavedLocation;
  onSucceeded: (id: string, weather: SavedWeather) => void;
  onFailed: (id: string, error: string) => void;
}

export function useSavedLocationFetch({
  location,
  onSucceeded,
  onFailed,
}: UseSavedLocationFetchParams) {
  const { id, latitude, longitude, units, status } = location;

  useEffect(() => {
    if (status !== 'loading') return;

    const controller = new AbortController();
    let ignore = false;

    fetchWeatherByCoords(latitude, longitude, units, controller.signal)
      .then((data) => {
        if (!ignore) {
          onSucceeded(id, {
            tempC: toTempC(data.temperature, units),
            code: data.weatherCode,
            fetchedAt: data.fetchedAt,
          });
        }
      })
      .catch((err: unknown) => {
        if (ignore || (err instanceof DOMException && err.name === 'AbortError')) return;
        const message = err instanceof Error ? err.message : 'Failed to refresh weather.';
        onFailed(id, message);
      });

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [id, latitude, longitude, units, status, onSucceeded, onFailed]);
}
