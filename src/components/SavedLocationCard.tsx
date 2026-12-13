import type { SavedLocation, Units } from '../types/types';

interface SavedLocationCardProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
}

function formatSavedTemp(tempC: number, units: Units): string {
  const value = units === 'imperial' ? (tempC * 9) / 5 + 32 : tempC;
  const symbol = units === 'imperial' ? '°F' : '°C';
  return `${Math.round(value)}${symbol}`;
}

export function SavedLocationCard({ location, onRemove, onRefetch }: SavedLocationCardProps) {
  return (
    <li className="saved-card">
      <div>
        <strong>{location.name}</strong>
        {location.weather ? (
          <span> — {formatSavedTemp(location.weather.tempC, location.units)}</span>
        ) : (
          <span> — {location.error ?? location.status}</span>
        )}
      </div>
      <div className="saved-card-actions">
        <button type="button" onClick={() => onRefetch(location.id)}>
          Refresh
        </button>
        <button type="button" onClick={() => onRemove(location.id)}>
          Remove
        </button>
      </div>
    </li>
  );
}
