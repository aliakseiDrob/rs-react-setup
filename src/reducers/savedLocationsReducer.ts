import type { SavedLocation } from '../types/types';

export type SavedLocationsAction =
  | { type: 'add'; payload: SavedLocation }
  | { type: 'remove'; id: string };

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
  }
}
