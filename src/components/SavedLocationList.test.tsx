import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../types/types';
import { SavedLocationItem } from './SavedLocationItem';
import { SavedLocationList } from './SavedLocationList';

vi.mock('./SavedLocationItem', () => ({
  SavedLocationItem: vi.fn(({ location }: { location: SavedLocation }) => (
    <li data-testid={`saved-item-${location.id}`}>{location.name}</li>
  )),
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

function renderList(locations: SavedLocation[] = []) {
  const callbacks = {
    onRemove: vi.fn(),
    onRefetch: vi.fn(),
    onRefetchSucceeded: vi.fn(),
    onRefetchFailed: vi.fn(),
  };

  render(<SavedLocationList locations={locations} {...callbacks} />);
  return callbacks;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('SavedLocationList — empty state', () => {
  it('renders section heading and empty state message when locations array is empty', () => {
    renderList([]);

    expect(screen.getByRole('region', { name: 'Saved locations' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Saved Locations' })).toBeInTheDocument();
    expect(screen.getByText('No saved locations yet')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(SavedLocationItem).not.toHaveBeenCalled();
  });
});

describe('SavedLocationList — populated list', () => {
  it('renders a list of SavedLocationItem components and passes all callbacks', () => {
    const locations = [
      createLocation({ id: 'loc-1', name: 'Berlin' }),
      createLocation({ id: 'loc-2', name: 'Minsk' }),
    ];
    const callbacks = renderList(locations);

    expect(screen.queryByText('No saved locations yet')).not.toBeInTheDocument();
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByTestId('saved-item-loc-1')).toHaveTextContent('Berlin');
    expect(screen.getByTestId('saved-item-loc-2')).toHaveTextContent('Minsk');

    expect(SavedLocationItem).toHaveBeenCalledTimes(2);
    expect(vi.mocked(SavedLocationItem).mock.calls[0][0]).toEqual({
      location: locations[0],
      ...callbacks,
    });
    expect(vi.mocked(SavedLocationItem).mock.calls[1][0]).toEqual({
      location: locations[1],
      ...callbacks,
    });
  });
});
