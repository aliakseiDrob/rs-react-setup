import type { SavedLocation, SavedWeather } from '../types/types';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationListProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onRefetchSucceeded: (id: string, weather: SavedWeather) => void;
  onRefetchFailed: (id: string, error: string) => void;
}

export function SavedLocationList({
  locations,
  onRemove,
  onRefetch,
  onRefetchSucceeded,
  onRefetchFailed,
}: SavedLocationListProps) {
  return (
    <section className="saved-locations" aria-label="Saved locations">
      <h2>Saved Locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet</p>
      ) : (
        <ul className="saved-list">
          {locations.map((loc) => (
            <SavedLocationItem
              key={loc.id}
              location={loc}
              onRemove={onRemove}
              onRefetch={onRefetch}
              onRefetchSucceeded={onRefetchSucceeded}
              onRefetchFailed={onRefetchFailed}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
