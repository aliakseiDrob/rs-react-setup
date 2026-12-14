import type { Units } from '../types/types';

function isUnits(value: unknown): value is Units {
  return value === 'metric' || value === 'imperial';
}

export { isUnits };
