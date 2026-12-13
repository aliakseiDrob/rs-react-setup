import type { SavedLocation } from '../types/types';
import { formatSavedTemp } from '../utils/temperature';

interface SavedLocationCardProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
}

export function SavedLocationCard({ location, onRemove, onRefetch }: SavedLocationCardProps) {
  const isLoading = location.status === 'loading';

  return (
    <li className="saved-card">
      <div>
        <strong>{location.name}</strong>
        {location.weather && (
          <span> — {formatSavedTemp(location.weather.tempC, location.units)}</span>
        )}
        {isLoading && <span> (Updating...)</span>}
        {location.status === 'error' && location.error && (
          <span role="alert"> — {location.error}</span>
        )}
      </div>
      <div className="saved-card-actions">
        <button type="button" disabled={isLoading} onClick={() => onRefetch(location.id)}>
          Refresh
        </button>
        <button type="button" onClick={() => onRemove(location.id)}>
          Remove
        </button>
      </div>
    </li>
  );
}
