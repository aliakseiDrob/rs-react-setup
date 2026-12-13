import type { Units } from '../types/types';

export function toTempC(temperature: number, units: Units): number {
  return units === 'metric' ? temperature : ((temperature - 32) * 5) / 9;
}

export function formatTemp(temperature: number, units: Units): string {
  const symbol = units === 'imperial' ? '°F' : '°C';
  return `${Math.round(temperature)}${symbol}`;
}

export function formatSavedTemp(tempC: number, units: Units): string {
  const value = units === 'imperial' ? (tempC * 9) / 5 + 32 : tempC;
  return formatTemp(value, units);
}
