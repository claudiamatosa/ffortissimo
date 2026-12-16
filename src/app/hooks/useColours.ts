import { useSyncExternalStore } from 'react';

/** The default follows the setting of the device. */
export type Colours = 'auto' | 'light' | 'dark';

const SETTING = 'colours';
const CHANGED = 'colours-changed';

/** For this visit, where the browser keeps nothing. */
let unkept: Colours | undefined;

const chosen = (): Colours => {
  try {
    const value = localStorage.getItem(SETTING);
    return value === 'light' || value === 'dark' ? value : 'auto';
  } catch {
    // Some browsers refuse when storage is turned off.
    return unkept ?? 'auto';
  }
};

/** Shows the colours someone chose, or leaves them to the device. Called once before the first page is drawn. */
export function showColours(colours: Colours = chosen()) {
  const root = document.documentElement;
  if (colours === 'auto') delete root.dataset.theme;
  else root.dataset.theme = colours;
}

const subscribe = (changed: () => void) => {
  window.addEventListener(CHANGED, changed);
  return () => window.removeEventListener(CHANGED, changed);
};

/** Light or dark around the music, and how to change it. Kept in this browser for the next visit. */
export function useColours(): [Colours, (next: Colours) => void] {
  const colours = useSyncExternalStore(subscribe, chosen);
  const change = (next: Colours) => {
    try {
      localStorage.setItem(SETTING, next);
    } catch {
      unkept = next;
    }
    showColours(next);
    window.dispatchEvent(new Event(CHANGED));
  };
  return [colours, change];
}
