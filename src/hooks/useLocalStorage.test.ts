import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { SavedLocation } from '../types/types';
import { parseSavedLocations, serializeSavedLocations } from '../storage/savedLocationsStorage';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'test:saved-locations';

beforeEach(() => {
  window.localStorage.clear();
});

describe('useLocalStorage', () => {
  it('replaces an unreadable snapshot with an empty saved-locations snapshot', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not valid json');

    const { result } = renderHook(() =>
      useLocalStorage<SavedLocation[]>(STORAGE_KEY, [], {
        parse: parseSavedLocations,
        serialize: serializeSavedLocations,
      }),
    );

    expect(result.current[0]).toEqual([]);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(
      JSON.stringify({ version: 1, locations: [] }),
    );
  });
});
