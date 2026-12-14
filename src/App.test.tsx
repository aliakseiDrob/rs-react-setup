import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { fetchCityWeather, fetchWeatherByCoords } from './api/weather-api';
import type { WeatherData } from './types/types';

vi.mock('./api/weather-api', () => ({
  fetchCityWeather: vi.fn(),
  fetchWeatherByCoords: vi.fn(),
}));

const minskWeather: WeatherData = {
  name: 'Minsk',
  country: 'Belarus',
  latitude: 53.9,
  longitude: 27.57,
  temperature: 15,
  weatherCode: 1,
  units: 'metric',
  fetchedAt: 1700000000000,
};

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe('App — search and units', () => {
  it('renders dashboard sections and searches city with selected units', async () => {
    vi.mocked(fetchCityWeather).mockResolvedValueOnce({
      ...minskWeather,
      temperature: 59,
      units: 'imperial',
    });
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();
    expect(screen.getByText('No saved locations yet')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Units'), 'imperial');
    await user.type(screen.getByLabelText('City'), 'Minsk');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(fetchCityWeather).toHaveBeenCalledWith('Minsk', 'imperial', expect.any(AbortSignal));
    expect(await screen.findByText(/59°F/u)).toBeInTheDocument();
  });
});

describe('App — saved locations management', () => {
  it('saves searched city to Saved Locations and removes it on Remove click', async () => {
    vi.mocked(fetchCityWeather).mockResolvedValueOnce(minskWeather);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('City'), 'Minsk');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    const saveButton = await screen.findByRole('button', { name: /save/iu });
    await user.click(saveButton);

    const savedItem = screen.getByRole('listitem');
    expect(savedItem).toHaveTextContent('Minsk');
    expect(savedItem).toHaveTextContent(/15°C/u);

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByText('No saved locations yet')).toBeInTheDocument();
  });
});

describe('App — saved location refresh', () => {
  it('refreshes saved location weather via fetchWeatherByCoords', async () => {
    vi.mocked(fetchCityWeather).mockResolvedValueOnce(minskWeather);
    vi.mocked(fetchWeatherByCoords).mockResolvedValueOnce({
      temperature: 22,
      weatherCode: 0,
      fetchedAt: 1700000005000,
    });
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('City'), 'Minsk');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.click(await screen.findByRole('button', { name: /save/iu }));

    await user.click(screen.getByRole('button', { name: 'Refresh' }));

    expect(fetchWeatherByCoords).toHaveBeenCalledWith(
      53.9,
      27.57,
      'metric',
      expect.any(AbortSignal),
    );
    expect(await screen.findByText(/22°C/u)).toBeInTheDocument();
  });
});

describe('App — search errors and persistence', () => {
  it('shows error alert when city search fails', async () => {
    vi.mocked(fetchCityWeather).mockRejectedValueOnce(new Error('City not found'));
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('City'), 'UnknownCity');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('City not found');
    expect(screen.queryByText('Search for a city to see the weather.')).not.toBeInTheDocument();
  });

  it('restores saved locations after reload without triggering extra refetch', () => {
    localStorage.setItem(
      'weather-dashboard:saved-locations',
      JSON.stringify({
        version: 1,
        locations: [
          {
            id: 'saved-1',
            name: 'Minsk',
            latitude: 53.9,
            longitude: 27.57,
            units: 'metric',
            weather: { tempC: 15, code: 1, fetchedAt: 1700000000000 },
          },
        ],
      }),
    );

    render(<App />);

    expect(screen.getByRole('listitem')).toHaveTextContent('Minsk');
    expect(screen.getByRole('listitem')).toHaveTextContent(/15°C/u);
    expect(fetchWeatherByCoords).not.toHaveBeenCalled();
  });
});
