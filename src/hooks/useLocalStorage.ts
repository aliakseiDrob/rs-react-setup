import { type Dispatch, type SetStateAction, useEffect, useState } from 'react';

export interface UseLocalStorageOptions<T> {
  parse?: (raw: unknown) => T;
  serialize?: (value: T) => unknown;
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options?: UseLocalStorageOptions<T>,
): readonly [T, Dispatch<SetStateAction<T>>] {
  const parse = options?.parse;
  const serialize = options?.serialize;

  const [value, setValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item === null) return initialValue;

      const parsed: unknown = JSON.parse(item);
      return parse ? parse(parsed) : (parsed as T);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      const payload = serialize ? serialize(value) : value;
      const serialized = JSON.stringify(payload);

      if (serialized === undefined || serialized === window.localStorage.getItem(key)) {
        return;
      }

      window.localStorage.setItem(key, serialized);
    } catch {
      // Ignore errors
    }
  }, [key, value, serialize]);

  return [value, setValue] as const;
}
