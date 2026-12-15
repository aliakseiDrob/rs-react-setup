import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCityWeather } from '../api/weather-api';
import type { WeatherData } from '../types/types';
import useWeatherSearch from './useWeatherSearch';

vi.mock('../api/weather-api', () => ({
  fetchCityWeather: vi.fn(),
}));

const sampleWeather: WeatherData = {
  name: 'Minsk',
  country: 'Belarus',
  latitude: 53.9,
  longitude: 27.57,
  temperature: 16,
  weatherCode: 1,
  units: 'metric',
  fetchedAt: 1700000000000,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useWeatherSearch — initial and success', () => {
  it('starts with idle state and does not fetch on mount', () => {
    const { result } = renderHook(() => useWeatherSearch());

    expect(result.current.currentResult).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(fetchCityWeather).not.toHaveBeenCalled();
  });

  it('fetches city weather on search and updates currentResult', async () => {
    vi.mocked(fetchCityWeather).mockResolvedValueOnce(sampleWeather);
    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Minsk', 'metric');
    });

    expect(result.current.isLoading).toBe(true);
    expect(fetchCityWeather).toHaveBeenCalledWith('Minsk', 'metric', expect.any(AbortSignal));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    expect(result.current.currentResult).toEqual(sampleWeather);
    expect(result.current.error).toBeNull();
  });
});

describe('useWeatherSearch — errors', () => {
  it('sets error message when fetchCityWeather rejects with Error', async () => {
    vi.mocked(fetchCityWeather).mockRejectedValueOnce(new Error('City not found'));
    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Atlantis', 'metric');
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    expect(result.current.error).toBe('City not found');
    expect(result.current.currentResult).toBeNull();
  });

  it('uses fallback message for non-Error rejections', async () => {
    vi.mocked(fetchCityWeather).mockRejectedValueOnce('raw failure');
    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Minsk', 'imperial');
    });

    await waitFor(() => {
      expect(result.current.error).toBe('Something went wrong.');
    });
  });
});

describe('useWeatherSearch — cancellation', () => {
  it('aborts previous request when a new search is triggered', async () => {
    let rejectFirst!: (reason?: unknown) => void;
    vi.mocked(fetchCityWeather)
      .mockReturnValueOnce(
        new Promise((_, reject) => {
          rejectFirst = reject;
        }),
      )
      .mockResolvedValueOnce(sampleWeather);

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Berlin', 'metric');
    });
    const firstSignal = vi.mocked(fetchCityWeather).mock.calls[0][2];

    act(() => {
      result.current.search('Minsk', 'metric');
    });
    expect(firstSignal?.aborted).toBe(true);

    rejectFirst(new DOMException('Aborted', 'AbortError'));
    await waitFor(() => {
      expect(result.current.currentResult).toEqual(sampleWeather);
    });
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });
});
