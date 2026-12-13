import type { Units, WeatherData } from '../types/types';
import { createUrl } from '../utils/createUrl';

export interface CoordsWeatherData {
  temperature: number;
  weatherCode: number;
  fetchedAt: number;
}

interface GeoLocation {
  id: number;
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: GeoLocation[];
}

interface ForecastResponse {
  current?: {
    temperature_2m: number;
    weather_code: number;
  };
}

function toApiTemperatureUnit(units: Units): 'celsius' | 'fahrenheit' {
  return units === 'metric' ? 'celsius' : 'fahrenheit';
}

async function fetchJson<T>(
  url: URL,
  signal: AbortSignal | undefined,
  networkErrorMessage: string,
  httpErrorPrefix: string,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new Error(networkErrorMessage, { cause: err });
  }

  if (!response.ok) {
    throw new Error(`${httpErrorPrefix} (${response.status}).`);
  }

  return (await response.json()) as T;
}

async function fetchCityLocation(query: string, signal?: AbortSignal): Promise<GeoLocation> {
  const geoUrl = createUrl('https://geocoding-api.open-meteo.com', '/v1/search', {
    name: query,
    count: 1,
    language: 'en',
    format: 'json',
  });

  const data = await fetchJson<GeocodingResponse>(
    geoUrl,
    signal,
    'Unable to reach weather service. Check your connection.',
    'Location lookup failed',
  );

  const match = data.results?.[0];
  if (!match) {
    throw new Error('City not found');
  }

  return match;
}

async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
) {
  const forecastUrl = createUrl('https://api.open-meteo.com', '/v1/forecast', {
    latitude,
    longitude,
    current: 'temperature_2m,weather_code',
    temperature_unit: toApiTemperatureUnit(units),
  });

  const data = await fetchJson<ForecastResponse>(
    forecastUrl,
    signal,
    'Unable to fetch forecast. Check your connection.',
    'Weather forecast failed',
  );

  if (!data.current) {
    throw new Error('Incomplete weather data received.');
  }

  return data.current;
}

export async function fetchCityWeather(
  query: string,
  units: Units,
  signal?: AbortSignal,
): Promise<WeatherData> {
  const location = await fetchCityLocation(query, signal);
  const current = await fetchCurrentWeather(location.latitude, location.longitude, units, signal);

  return {
    name: location.name,
    country: location.country,
    latitude: location.latitude,
    longitude: location.longitude,
    temperature: current.temperature_2m,
    weatherCode: current.weather_code,
    units,
    fetchedAt: Date.now(),
  };
}

export async function fetchWeatherByCoords(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<CoordsWeatherData> {
  const current = await fetchCurrentWeather(latitude, longitude, units, signal);

  return {
    temperature: current.temperature_2m,
    weatherCode: current.weather_code,
    fetchedAt: Date.now(),
  };
}
