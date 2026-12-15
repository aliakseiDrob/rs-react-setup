import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../types/types';
import { SavedLocationCard } from './SavedLocationCard';

function createLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: 'loc-1',
    name: 'Berlin',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric',
    status: 'success',
    weather: { tempC: 20, code: 1, fetchedAt: 1700000000000 },
    ...overrides,
  };
}

function renderCard(overrides: Partial<SavedLocation> = {}) {
  const onRemove = vi.fn();
  const onRefetch = vi.fn();
  const location = createLocation(overrides);
  render(<SavedLocationCard location={location} onRemove={onRemove} onRefetch={onRefetch} />);
  return { onRemove, onRefetch };
}

describe('SavedLocationCard — weather display', () => {
  it('renders city name and formatted metric temperature', () => {
    renderCard({
      name: 'Berlin',
      units: 'metric',
      weather: { tempC: 20.4, code: 1, fetchedAt: 1700000000000 },
    });

    expect(screen.getByText('Berlin')).toBeInTheDocument();
    expect(screen.getByText(/20°C/u)).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveAttribute('aria-busy', 'false');
  });

  it('renders converted temperature when units are imperial', () => {
    renderCard({
      units: 'imperial',
      weather: { tempC: 20, code: 1, fetchedAt: 1700000000000 },
    });

    expect(screen.getByText(/68°F/u)).toBeInTheDocument();
  });
});

describe('SavedLocationCard — status states', () => {
  it('shows "No weather data yet" when status is idle and weather is missing', () => {
    renderCard({ status: 'idle', weather: undefined });

    expect(screen.getByText(/No weather data yet/u)).toBeInTheDocument();
  });

  it('shows loading indicator, sets aria-busy, and disables Refresh while loading', () => {
    renderCard({
      status: 'loading',
      weather: { tempC: 15, code: 2, fetchedAt: 1700000000000 },
    });

    expect(screen.getByRole('listitem')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('(Updating...)')).toBeInTheDocument();
    expect(screen.getByText(/15°C/u)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeEnabled();
  });

  it('renders error message with role alert when status is error', () => {
    renderCard({
      status: 'error',
      weather: undefined,
      error: 'Failed to load weather',
    });

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load weather');
    expect(screen.queryByText(/No weather data yet/u)).not.toBeInTheDocument();
  });
});

describe('SavedLocationCard — actions', () => {
  it('calls onRefetch and onRemove with location id on button clicks', () => {
    const { onRefetch, onRemove } = renderCard({ id: 'city-42' });

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(onRefetch).toHaveBeenCalledTimes(1);
    expect(onRefetch).toHaveBeenCalledWith('city-42');

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledWith('city-42');
  });
});
