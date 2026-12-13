import type { SavedLocation, SavedWeather } from '../types/types';
import { useSavedLocationFetch } from '../hooks/useSavedLocationFetch';
import { SavedLocationCard } from './SavedLocationCard';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onRefetchSucceeded: (id: string, weather: SavedWeather) => void;
  onRefetchFailed: (id: string, error: string) => void;
}

export function SavedLocationItem({
  location,
  onRemove,
  onRefetch,
  onRefetchSucceeded,
  onRefetchFailed,
}: SavedLocationItemProps) {
  useSavedLocationFetch({
    location,
    onSucceeded: onRefetchSucceeded,
    onFailed: onRefetchFailed,
  });

  return <SavedLocationCard location={location} onRemove={onRemove} onRefetch={onRefetch} />;
}
