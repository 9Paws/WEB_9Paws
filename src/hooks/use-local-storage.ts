'use client';

import * as React from 'react';

const LOCAL_EVENT = '9paws:local-storage';

export function useLocalStorage<T>(
  key: string,
  fallback: T
): [T, (next: T | ((prev: T) => T)) => void, () => void] {
  const fallbackRef = React.useRef(fallback);
  const cacheRef = React.useRef<{ raw: string | null; parsed: T }>({
    raw: null,
    parsed: fallback,
  });

  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      const onStorage = (e: StorageEvent) => {
        if (e.key === null || e.key === key) {
          onStoreChange();
        }
      };
      const onLocal = (e: Event) => {
        const detail = (e as CustomEvent<string>).detail;
        if (detail === key) {
          onStoreChange();
        }
      };
      window.addEventListener('storage', onStorage);
      window.addEventListener(LOCAL_EVENT, onLocal);
      return () => {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(LOCAL_EVENT, onLocal);
      };
    },
    [key]
  );

  const getSnapshot = React.useCallback((): T => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) {
        return fallbackRef.current;
      }
      if (cacheRef.current.raw === raw) {
        return cacheRef.current.parsed;
      }
      const parsed = JSON.parse(raw) as T;
      cacheRef.current = { raw, parsed };
      return parsed;
    } catch {
      return fallbackRef.current;
    }
  }, [key]);

  const value = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => fallbackRef.current
  );

  const setStoredValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = getSnapshot();
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(current) : next;
      try {
        const raw = JSON.stringify(resolved);
        cacheRef.current = { raw, parsed: resolved };
        try {
          window.localStorage.setItem(key, raw);
        } catch {
          // Ignore storage quota / private mode errors; keep in-memory cache updated
        }
        window.dispatchEvent(new CustomEvent(LOCAL_EVENT, { detail: key }));
      } catch {
        // Ignore serialization errors
      }
    },
    [key, getSnapshot]
  );

  const removeStoredValue = React.useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      cacheRef.current = { raw: null, parsed: fallbackRef.current };
      window.dispatchEvent(new CustomEvent(LOCAL_EVENT, { detail: key }));
    } catch {
      // Ignore storage errors
    }
  }, [key]);

  return [value, setStoredValue, removeStoredValue];
}
