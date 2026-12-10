type Units = 'metric' | 'imperial';
type Status = 'idle' | 'loading' | 'success' | 'error';

interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: { tempC: number; code: number; fetchedAt: number };
  status: Status;
  error?: string;
}

export type { Units, Status, SavedLocation };
