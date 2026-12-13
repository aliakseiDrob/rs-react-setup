import type { SavedLocation, SavedWeather } from '../types/types';

export type SavedLocationsAction =
  | { type: 'add'; payload: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refetchStarted'; id: string }
  | { type: 'refetchSucceeded'; id: string; weather: SavedWeather }
  | { type: 'refetchFailed'; id: string; error: string };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add': {
      return [...state, action.payload];
    }

    case 'remove':
      return state.filter((item) => item.id !== action.id);

    case 'refetchStarted':
      return state.map((item) =>
        item.id === action.id ? { ...item, status: 'loading', error: undefined } : item,
      );

    case 'refetchSucceeded':
      return state.map((item) =>
        item.id === action.id
          ? {
              ...item,
              weather: action.weather,
              status: 'success',
              error: undefined,
            }
          : item,
      );

    case 'refetchFailed':
      return state.map((item) =>
        item.id === action.id ? { ...item, status: 'error', error: action.error } : item,
      );
  }
}
