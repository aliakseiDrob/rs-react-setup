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
  temperature: number;
}

interface WeatherData {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
  temperature: number;
  weatherCode: number;
  units: Units;
}

export type { Units, Status, SavedLocation, WeatherData };
