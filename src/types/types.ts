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

type SavedWeather = NonNullable<SavedLocation['weather']>;

interface WeatherData {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
  temperature: number;
  weatherCode: number;
  units: Units;
  fetchedAt: number;
}

export type { Units, Status, SavedLocation, SavedWeather, WeatherData };
