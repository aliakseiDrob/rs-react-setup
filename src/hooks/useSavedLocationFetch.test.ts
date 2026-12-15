import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchWeatherByCoords } from '../api/weather-api';
import type { SavedLocation } from '../types/types';
import { useSavedLocationFetch } from './useSavedLocationFetch';

vi.mock('../api/weather-api', () => ({
  fetchWeatherByCoords: vi.fn(),
}));

function createLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: 'loc-1',
    name: 'Berlin',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric',
    status: 'loading',
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useSavedLocationFetch — idle and success', () => {
  it('does not fetch when status is not loading', () => {
    const location = createLocation({ status: 'idle' });

    renderHook(() =>
      useSavedLocationFetch({
        location,
        onSucceeded: vi.fn(),
        onFailed: vi.fn(),
      }),
    );

    expect(fetchWeatherByCoords).not.toHaveBeenCalled();
  });

  it('fetches weather, converts imperial temp to Celsius, and calls onSucceeded', async () => {
    vi.mocked(fetchWeatherByCoords).mockResolvedValueOnce({
      temperature: 68,
      weatherCode: 2,
      fetchedAt: 1700000000000,
    });
    const onSucceeded = vi.fn();
    const location = createLocation({ id: 'loc-2', units: 'imperial' });

    renderHook(() => useSavedLocationFetch({ location, onSucceeded, onFailed: vi.fn() }));

    expect(fetchWeatherByCoords).toHaveBeenCalledWith(
      52.52,
      13.41,
      'imperial',
      expect.any(AbortSignal),
    );
    await waitFor(() => {
      expect(onSucceeded).toHaveBeenCalledWith('loc-2', {
        tempC: 20,
        code: 2,
        fetchedAt: 1700000000000,
      });
    });
  });
});

describe('useSavedLocationFetch — errors', () => {
  it('calls onFailed with Error message when request rejects', async () => {
    vi.mocked(fetchWeatherByCoords).mockRejectedValueOnce(
      new Error('Weather forecast failed (500).'),
    );
    const onFailed = vi.fn();
    const location = createLocation({ id: 'loc-3' });

    renderHook(() => useSavedLocationFetch({ location, onSucceeded: vi.fn(), onFailed }));

    await waitFor(() => {
      expect(onFailed).toHaveBeenCalledWith('loc-3', 'Weather forecast failed (500).');
    });
  });

  it('uses fallback message for non-Error rejections', async () => {
    vi.mocked(fetchWeatherByCoords).mockRejectedValueOnce('unexpected string');
    const onFailed = vi.fn();
    const location = createLocation({ id: 'loc-4' });

    renderHook(() => useSavedLocationFetch({ location, onSucceeded: vi.fn(), onFailed }));

    await waitFor(() => {
      expect(onFailed).toHaveBeenCalledWith('loc-4', 'Failed to refresh weather.');
    });
  });
});

describe('useSavedLocationFetch — cleanup', () => {
  it('aborts in-flight request on unmount without invoking callbacks', async () => {
    let rejectRequest!: (reason?: unknown) => void;
    vi.mocked(fetchWeatherByCoords).mockReturnValueOnce(
      new Promise((_, reject) => {
        rejectRequest = reject;
      }),
    );
    const onSucceeded = vi.fn();
    const onFailed = vi.fn();

    const { unmount } = renderHook(() =>
      useSavedLocationFetch({
        location: createLocation(),
        onSucceeded,
        onFailed,
      }),
    );

    const signal = vi.mocked(fetchWeatherByCoords).mock.calls[0][3];
    expect(signal?.aborted).toBe(false);

    unmount();
    expect(signal?.aborted).toBe(true);

    rejectRequest(new DOMException('Aborted', 'AbortError'));
    await Promise.resolve();

    expect(onSucceeded).not.toHaveBeenCalled();
    expect(onFailed).not.toHaveBeenCalled();
  });
});
