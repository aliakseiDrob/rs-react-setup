import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCityWeather, fetchWeatherByCoords } from './weather-api';

const fetchMock = vi.fn<typeof fetch>();

function mockJsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: vi.fn().mockResolvedValue(body),
  } as unknown as Response;
}

function mockGeocodeHit(name = 'Berlin', country?: string) {
  fetchMock.mockResolvedValueOnce(
    mockJsonResponse({
      results: [{ id: 1, name, country, latitude: 52.52, longitude: 13.41 }],
    }),
  );
}

function mockForecastHit(temp: number, code: number) {
  fetchMock.mockResolvedValueOnce(
    mockJsonResponse({ current: { temperature_2m: temp, weather_code: code } }),
  );
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(Date, 'now').mockReturnValue(1700000000000);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('fetchCityWeather — success', () => {
  it('geocodes city and fetches weather in metric units', async () => {
    mockGeocodeHit('Berlin', 'Germany');
    mockForecastHit(18.5, 2);

    const controller = new AbortController();
    const result = await fetchCityWeather('Berlin', 'metric', controller.signal);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [geoUrl, geoInit] = fetchMock.mock.calls[0];
    expect(String(geoUrl)).toContain('https://geocoding-api.open-meteo.com');
    expect(String(geoUrl)).toContain('name=Berlin');
    expect(String(geoUrl)).toContain('count=1');
    expect(geoInit).toEqual({ signal: controller.signal });

    const [forecastUrl, forecastInit] = fetchMock.mock.calls[1];
    expect(String(forecastUrl)).toContain('https://api.open-meteo.com');
    expect(String(forecastUrl)).toContain('latitude=52.52');
    expect(String(forecastUrl)).toContain('longitude=13.41');
    expect(String(forecastUrl)).toContain('temperature_unit=celsius');
    expect(forecastInit).toEqual({ signal: controller.signal });

    expect(result).toEqual({
      name: 'Berlin',
      country: 'Germany',
      latitude: 52.52,
      longitude: 13.41,
      temperature: 18.5,
      weatherCode: 2,
      units: 'metric',
      fetchedAt: 1700000000000,
    });
  });

  it('requests fahrenheit when units are imperial', async () => {
    mockGeocodeHit('New York');
    mockForecastHit(72, 0);

    const result = await fetchCityWeather('New York', 'imperial');

    expect(String(fetchMock.mock.calls[1][0])).toContain('temperature_unit=fahrenheit');
    expect(result.units).toBe('imperial');
    expect(result.temperature).toBe(72);
  });
});

describe('fetchCityWeather — geocoding errors', () => {
  it('throws "City not found" when geocoding returns no matches', async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ results: [] }));

    await expect(fetchCityWeather('UnknownCity', 'metric')).rejects.toThrow('City not found');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws friendly network error when geocoding fetch fails', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(fetchCityWeather('Berlin', 'metric')).rejects.toThrow(
      'Unable to reach weather service. Check your connection.',
    );
  });

  it('throws HTTP status error when geocoding responds non-ok', async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse({}, false, 502));

    await expect(fetchCityWeather('Berlin', 'metric')).rejects.toThrow(
      'Location lookup failed (502).',
    );
  });
});

describe('fetchCityWeather — forecast & abort errors', () => {
  it('throws friendly network error when forecast fetch fails', async () => {
    mockGeocodeHit();
    fetchMock.mockRejectedValueOnce(new TypeError('Network down'));

    await expect(fetchCityWeather('Berlin', 'metric')).rejects.toThrow(
      'Unable to fetch forecast. Check your connection.',
    );
  });

  it('throws HTTP status error when forecast responds non-ok', async () => {
    mockGeocodeHit();
    fetchMock.mockResolvedValueOnce(mockJsonResponse({}, false, 500));

    await expect(fetchCityWeather('Berlin', 'metric')).rejects.toThrow(
      'Weather forecast failed (500).',
    );
  });

  it('throws incomplete data error when forecast lacks current field', async () => {
    mockGeocodeHit();
    fetchMock.mockResolvedValueOnce(mockJsonResponse({}));

    await expect(fetchCityWeather('Berlin', 'metric')).rejects.toThrow(
      'Incomplete weather data received.',
    );
  });

  it('rethrows AbortError without wrapping it', async () => {
    const abortError = new DOMException('Aborted', 'AbortError');
    fetchMock.mockRejectedValueOnce(abortError);

    await expect(fetchCityWeather('Berlin', 'metric')).rejects.toBe(abortError);
  });
});

describe('fetchWeatherByCoords', () => {
  it('fetches current weather directly by coordinates without geocoding', async () => {
    mockForecastHit(65.4, 3);

    const controller = new AbortController();
    const result = await fetchWeatherByCoords(51.5, -0.12, 'imperial', controller.signal);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain('https://api.open-meteo.com');
    expect(String(url)).toContain('latitude=51.5');
    expect(String(url)).toContain('longitude=-0.12');
    expect(String(url)).toContain('temperature_unit=fahrenheit');
    expect(init).toEqual({ signal: controller.signal });
    expect(result).toEqual({
      temperature: 65.4,
      weatherCode: 3,
      fetchedAt: 1700000000000,
    });
  });

  it('rethrows AbortError when aborted mid-flight', async () => {
    const abortError = new DOMException('Aborted', 'AbortError');
    fetchMock.mockRejectedValueOnce(abortError);

    await expect(fetchWeatherByCoords(51.5, -0.12, 'metric')).rejects.toBe(abortError);
  });
});
