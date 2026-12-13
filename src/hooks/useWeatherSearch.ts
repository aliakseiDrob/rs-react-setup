import { useEffect, useState } from 'react';
import type { Units, WeatherData } from '../types/types';
import { fetchCityWeather } from '../api/weather-api';

interface SearchRequest {
  query: string;
  units: Units;
}

export default function useWeatherSearch() {
  const [submittedSearch, setSubmittedSearch] = useState<SearchRequest | null>(null);
  const [currentResult, setCurrentResult] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = (query: string, units: Units) => {
    setIsLoading(true);
    setError(null);
    setCurrentResult(null);
    setSubmittedSearch({ query, units });
  };

  useEffect(() => {
    if (!submittedSearch) return;
    const controller = new AbortController();
    let ignore = false;

    fetchCityWeather(submittedSearch.query, submittedSearch.units, controller.signal)
      .then((data) => {
        if (!ignore) setCurrentResult(data);
      })
      .catch((err: unknown) => {
        if (ignore || (err instanceof DOMException && err.name === 'AbortError')) return;
        setError(err instanceof Error ? err.message : 'Something went wrong.');
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [submittedSearch]);

  return { currentResult, isLoading, error, search };
}
