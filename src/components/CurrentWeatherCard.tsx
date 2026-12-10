import type { WeatherData } from '../types/types';

interface CurrentWeatherCardProps {
  lastQuery: string;
  result: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  onSave: () => void;
}

export function CurrentWeatherCard({
  lastQuery,
  result,
  isLoading,
  error,
  onSave,
}: CurrentWeatherCardProps) {
  return (
    <section className="current-weather" aria-label="Current weather">
      <h2>Current Weather</h2>
      {lastQuery && <p>Last search: {lastQuery}</p>}
      {isLoading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {result ? (
        <div>
          <p>
            {result.name}: {result.temperature}°
          </p>
          <button type="button" onClick={onSave}>
            Save Location
          </button>
        </div>
      ) : (
        !lastQuery && <p>Search for a city to see the weather.</p>
      )}
    </section>
  );
}
