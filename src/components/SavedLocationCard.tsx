import type { SavedLocation } from '../types/types';

interface SavedLocationCardProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
}

export function SavedLocationCard({ location, onRemove, onRefetch }: SavedLocationCardProps) {
  const unitSymbol = location.units === 'metric' ? '°C' : '°F';

  return (
    <li className="saved-card">
      <div>
        <strong>{location.name}</strong>
        {location.weather ? (
          <span>
            {' '}
            — {location.weather.tempC}
            {unitSymbol}
          </span>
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
