import { useReducer, useState } from 'react';
import { savedLocationsReducer } from './reducers/savedLocationsReducer';
import type { SavedLocation, Units, WeatherData } from './types/types';
import { UnitSelector } from './components/UnitSelector';
import { SearchBar } from './components/SearchBar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { SavedLocationList } from './components/SavedLocationList';
import './App.css';
import useWeatherSearch from './hooks/useWeatherSearch';

const noop = () => {};

function toTempC(temperature: number, units: Units): number {
  return units === 'metric' ? temperature : ((temperature - 32) * 5) / 9;
}

function toSavedLocation(result: WeatherData): SavedLocation {
  return {
    id: crypto.randomUUID(),
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    units: result.units,
    status: 'success',
    weather: {
      tempC: toTempC(result.temperature, result.units),
      code: result.weatherCode,
      fetchedAt: result.fetchedAt,
    },
  };
}

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, []);
  const { currentResult, isLoading, error, search } = useWeatherSearch();

  const handleSearch = (query: string) => search(query, units);

  const handleSave = () => {
    if (!currentResult) return;
    dispatch({
      type: 'add',
      payload: toSavedLocation(currentResult),
    });
  };

  const handleRemove = (id: string) => dispatch({ type: 'remove', id });

  return (
    <div className="app">
      <header className="app-header">
        <h1>Weather Dashboard</h1>
      </header>

      <main className="app-main">
        <section className="search-zone" aria-label="Search">
          <SearchBar onSearch={handleSearch} />
          <UnitSelector units={units} onChange={setUnits} />
        </section>

        <CurrentWeatherCard
          result={currentResult}
          isLoading={isLoading}
          error={error}
          onSave={handleSave}
        />

        <SavedLocationList locations={savedLocations} onRemove={handleRemove} onRefetch={noop} />
      </main>
    </div>
  );
}
