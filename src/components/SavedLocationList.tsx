import type { SavedLocation } from '../types/types';
import { SavedLocationCard } from './SavedLocationCard';

interface SavedLocationListProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
}

export function SavedLocationList({ locations, onRemove, onRefetch }: SavedLocationListProps) {
  return (
    <section className="saved-locations" aria-label="Saved locations">
      <h2>Saved Locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet</p>
      ) : (
        <ul className="saved-list">
          {locations.map((loc) => (
            <SavedLocationCard
              key={loc.id}
              location={loc}
              onRemove={onRemove}
              onRefetch={onRefetch}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
