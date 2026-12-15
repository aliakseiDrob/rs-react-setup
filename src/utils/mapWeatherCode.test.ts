import { describe, expect, it } from 'vitest';
import { mapWeatherCode } from './mapWeatherCode';

describe('mapWeatherCode — clear, cloudy, fog, and drizzle', () => {
  it('returns "Clear sky" for code 0', () => {
    expect(mapWeatherCode(0)).toBe('Clear sky');
  });

  it('returns "Partly cloudy" for codes 1 through 3', () => {
    expect(mapWeatherCode(1)).toBe('Partly cloudy');
    expect(mapWeatherCode(2)).toBe('Partly cloudy');
    expect(mapWeatherCode(3)).toBe('Partly cloudy');
  });

  it('returns "Fog" for codes 45 and 48', () => {
    expect(mapWeatherCode(45)).toBe('Fog');
    expect(mapWeatherCode(48)).toBe('Fog');
  });

  it('returns "Drizzle" for codes 51 through 57', () => {
    expect(mapWeatherCode(51)).toBe('Drizzle');
    expect(mapWeatherCode(55)).toBe('Drizzle');
    expect(mapWeatherCode(57)).toBe('Drizzle');
  });
});

describe('mapWeatherCode — precipitation, storms, and fallback', () => {
  it('returns "Rain" for codes 61-67 and 80-82', () => {
    expect(mapWeatherCode(61)).toBe('Rain');
    expect(mapWeatherCode(67)).toBe('Rain');
    expect(mapWeatherCode(80)).toBe('Rain');
    expect(mapWeatherCode(82)).toBe('Rain');
  });

  it('returns "Snow" for codes 71-77, 85, and 86', () => {
    expect(mapWeatherCode(71)).toBe('Snow');
    expect(mapWeatherCode(77)).toBe('Snow');
    expect(mapWeatherCode(85)).toBe('Snow');
    expect(mapWeatherCode(86)).toBe('Snow');
  });

  it('returns "Thunderstorm" for codes 95 and above', () => {
    expect(mapWeatherCode(95)).toBe('Thunderstorm');
    expect(mapWeatherCode(99)).toBe('Thunderstorm');
  });

  it('returns "Overcast" for unmapped codes', () => {
    expect(mapWeatherCode(4)).toBe('Overcast');
    expect(mapWeatherCode(50)).toBe('Overcast');
    expect(mapWeatherCode(90)).toBe('Overcast');
  });
});
