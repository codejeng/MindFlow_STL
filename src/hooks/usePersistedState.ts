"use client";

import { useCallback, useState, useSyncExternalStore, type SetStateAction } from "react";

// ─── State that survives a refresh ───────────────────────────────────────────
//
// Works like useState, but every component using the same key shares the value and it
// is written to this device's localStorage. If storage is blocked or full the app
// keeps working from memory.

const PREFIX = "mindflow:";
// Raise this when the shape of any saved value changes, so old games are dropped, not misread
const VERSION = 3;

const values = new Map<string, unknown>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((notify) => notify());

function load(key: string): unknown {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFIX + key) ?? "null");
    return saved?.version === VERSION ? saved.value : undefined;
  } catch {
    return undefined;
  }
}

function read<T>(key: string, initial: T): T {
  if (!values.has(key)) values.set(key, load(key) ?? initial);
  return values.get(key) as T;
}

/** Forgets every saved value, including ones whose page is not open. */
export function clearPersistedState() {
  values.clear();
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k));
  } catch { /* storage is blocked, so nothing was saved */ }
  emit();
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
};

/**
 * @param toSaved what to restore after a refresh when it should differ from what is on
 *                screen now, e.g. a private page that has to ask for its owner again.
 *                Pass a function defined outside the component.
 */
export function usePersistedState<T>(key: string, initialValue: T | (() => T), toSaved?: (value: T) => T): [T, (next: SetStateAction<T>) => void] {
  const [initial] = useState(initialValue);
  const value = useSyncExternalStore(subscribe, () => read(key, initial), () => initial);

  const setValue = useCallback((next: SetStateAction<T>) => {
    const updated = typeof next === "function" ? (next as (prev: T) => T)(read(key, initial)) : next;
    values.set(key, updated);
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify({ version: VERSION, value: toSaved ? toSaved(updated) : updated }));
    } catch { /* keep playing from memory */ }
    emit();
  }, [key, initial, toSaved]);

  return [value, setValue];
}

const never = () => () => {};

/** False on the server and while React takes over its HTML, when saved state cannot be shown yet. */
export const useHydrated = (): boolean => useSyncExternalStore(never, () => true, () => false);
