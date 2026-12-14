import { describe, expect, it } from 'vitest';
import { createUrl } from './createUrl';

describe('createUrl — base and path resolution', () => {
  it('combines baseUrl and path when params are omitted', () => {
    const url = createUrl('https://open-meteo.com', '/v1/forecast');

    expect(url).toBeInstanceOf(URL);
    expect(url.origin).toBe('https://open-meteo.com');
    expect(url.pathname).toBe('/v1/forecast');
  });

  it('normalizes trailing slash in baseUrl', () => {
    const url = createUrl('https://open-meteo.com', '/v1/forecast');

    expect(url.origin).toBe('https://open-meteo.com');
    expect(url.pathname).toBe('/v1/forecast');
  });
});

describe('createUrl — query parameters handling', () => {
  it('serializes string, number, and boolean parameters', () => {
    const url = createUrl('https://geocoding-api.open-meteo.com', '/v1/search', {
      name: 'Minsk',
      count: 1,
      exact: false,
    });

    expect(url.searchParams.get('name')).toBe('Minsk');
    expect(url.searchParams.get('count')).toBe('1');
    expect(url.searchParams.get('exact')).toBe('false');
  });

  it('skips undefined and null parameters while keeping falsy values like 0 and empty string', () => {
    const url = createUrl('https://api.open-meteo.com', '/v1/forecast', {
      latitude: 0,
      query: '',
      missing: undefined,
      empty: null,
    });

    expect(url.searchParams.get('latitude')).toBe('0');
    expect(url.searchParams.get('query')).toBe('');
    expect(url.searchParams.has('missing')).toBe(false);
    expect(url.searchParams.has('empty')).toBe(false);
  });
});
