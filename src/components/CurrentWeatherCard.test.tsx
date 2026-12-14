import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { WeatherData } from '../types/types';
import { CurrentWeatherCard } from './CurrentWeatherCard';

const baseResult: WeatherData = {
  name: 'Berlin',
  country: 'Germany',
  latitude: 52.52,
  longitude: 13.41,
  temperature: 18.4,
  weatherCode: 1,
  units: 'metric',
  fetchedAt: 1700000000000,
};

describe('CurrentWeatherCard — states', () => {
  it('renders empty prompt when idle without result or error', () => {
    render(<CurrentWeatherCard result={null} isLoading={false} error={null} onSave={vi.fn()} />);

    expect(screen.getByText('Search for a city to see the weather.')).toBeInTheDocument();
  });

  it('renders loading indicator while loading', () => {
    render(<CurrentWeatherCard result={null} isLoading={true} error={null} onSave={vi.fn()} />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders alert message when error is present', () => {
    render(
      <CurrentWeatherCard
        result={null}
        isLoading={false}
        error="City not found"
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('City not found');
  });
});

describe('CurrentWeatherCard — result details', () => {
  it('renders city with country, formatted weather, and triggers onSave', () => {
    const onSave = vi.fn();
    render(
      <CurrentWeatherCard result={baseResult} isLoading={false} error={null} onSave={onSave} />,
    );

    expect(screen.getByText('Berlin, Germany')).toBeInTheDocument();
    expect(screen.getByText(/18°C — Partly cloudy/u)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Save Location' }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('renders only city name when country is omitted', () => {
    const withoutCountry: WeatherData = { ...baseResult, name: 'Singapore', country: undefined };
    render(
      <CurrentWeatherCard
        result={withoutCountry}
        isLoading={false}
        error={null}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByText('Singapore')).toBeInTheDocument();
    expect(screen.queryByText(/Singapore,/u)).not.toBeInTheDocument();
  });
});
