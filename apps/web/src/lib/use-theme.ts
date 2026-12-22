import { useSyncExternalStore } from 'react';
import { THEME_KEY } from './theme';

export type Theme = 'light' | 'night';

const CHANGE_EVENT = 'lawnguy-theme-change';

function currentTheme(): Theme {
  return document.documentElement.dataset.lawnguyTheme === 'night' ? 'night' : 'light';
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, currentTheme, () => 'light');
}

export function saveTheme(theme: Theme) {
  document.documentElement.dataset.lawnguyTheme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private windows can refuse storage. The choice still holds for this visit.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
