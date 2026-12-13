import type { WeatherData } from '../types/types';
import { mapWeatherCode } from '../utils/mapWeatherCode';

interface CurrentWeatherCardProps {
  result: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  onSave: () => void;
}

export function CurrentWeatherCard({ result, isLoading, error, onSave }: CurrentWeatherCardProps) {
  const unitSymbol = result?.units === 'metric' ? '°C' : '°F';

  return (
    <section className="current-weather" aria-label="Current weather">
      <h2>Current Weather</h2>
      {isLoading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {result && !isLoading && (
        <div className="current-weather-details">
          <p className="current-location">
            <strong>
              {result.name}
              {result.country ? `, ${result.country}` : ''}
            </strong>
          </p>
          <p className="current-temp">
            {result.temperature}
            {unitSymbol} — {mapWeatherCode(result.weatherCode)}
          </p>
          <button type="button" onClick={onSave}>
            Save Location
          </button>
        </div>
      )}
      {!result && !isLoading && !error && <p>Search for a city to see the weather.</p>}
    </section>
  );
}
