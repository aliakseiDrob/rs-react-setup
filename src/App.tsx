import { useState } from 'react';
import type { Units } from './types/types';
import { UnitSelector } from './components/UnitSelector';
import { SearchBar } from './components/SearchBar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { SavedLocationList } from './components/SavedLocationList';
import useWeatherSearch from './hooks/useWeatherSearch';
import { useSavedLocations } from './hooks/useSavedLocations';
import './App.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorTrigger } from './components/ErrorTrigger';

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const { currentResult, isLoading, error, search } = useWeatherSearch();
  const saved = useSavedLocations();

  const handleSearch = (query: string) => search(query, units);
  const handleSave = () => {
    if (currentResult) saved.add(currentResult);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Weather Dashboard</h1>
      </header>

      <main className="app-main">
        <ErrorBoundary>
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

          <SavedLocationList
            locations={saved.savedLocations}
            onRemove={saved.remove}
            onRefetch={saved.refetch}
            onRefetchSucceeded={saved.refetchSucceeded}
            onRefetchFailed={saved.refetchFailed}
          />
          <ErrorTrigger />
        </ErrorBoundary>
      </main>
    </div>
  );
}
