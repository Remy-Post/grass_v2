import { useSyncExternalStore } from 'react';
import { THEME_CHANGE, THEME_KEY } from './theme';

export type Theme = 'light' | 'night';

function currentTheme(): Theme {
  return document.documentElement.dataset.lawnguyTheme === 'night' ? 'night' : 'light';
}

export function onThemeChange(onChange: () => void) {
  window.addEventListener(THEME_CHANGE, onChange);
  return () => window.removeEventListener(THEME_CHANGE, onChange);
}

export function useTheme(): Theme {
  return useSyncExternalStore(onThemeChange, currentTheme, () => 'light');
}

export function saveTheme(theme: Theme) {
  document.documentElement.dataset.lawnguyTheme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private windows can refuse storage. The choice still holds for this visit.
  }
  window.dispatchEvent(new Event(THEME_CHANGE));
}
