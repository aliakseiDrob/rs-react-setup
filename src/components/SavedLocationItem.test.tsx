import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSavedLocationFetch } from '../hooks/useSavedLocationFetch';
import type { SavedLocation } from '../types/types';
import { SavedLocationCard } from './SavedLocationCard';
import { SavedLocationItem } from './SavedLocationItem';

vi.mock('../hooks/useSavedLocationFetch', () => ({
  useSavedLocationFetch: vi.fn(),
}));

vi.mock('./SavedLocationCard', () => ({
  SavedLocationCard: vi.fn(() => <li data-testid="saved-location-card" />),
}));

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

function renderItem(locationOverrides: Partial<SavedLocation> = {}) {
  const location = createLocation(locationOverrides);
  const callbacks = {
    onRemove: vi.fn(),
    onRefetch: vi.fn(),
    onRefetchSucceeded: vi.fn(),
    onRefetchFailed: vi.fn(),
  };

  render(<SavedLocationItem location={location} {...callbacks} />);
  return { location, ...callbacks };
}

describe('SavedLocationItem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('passes location and fetch callbacks to useSavedLocationFetch', () => {
    const { location, onRefetchSucceeded, onRefetchFailed } = renderItem({
      status: 'loading',
    });

    expect(useSavedLocationFetch).toHaveBeenCalledWith({
      location,
      onSucceeded: onRefetchSucceeded,
      onFailed: onRefetchFailed,
    });
  });

  it('renders SavedLocationCard with location and action handlers', () => {
    const { location, onRemove, onRefetch } = renderItem({
      id: 'city-7',
      name: 'Paris',
    });

    expect(screen.getByTestId('saved-location-card')).toBeInTheDocument();
    expect(SavedLocationCard).toHaveBeenCalledWith({ location, onRemove, onRefetch }, undefined);
  });
});
