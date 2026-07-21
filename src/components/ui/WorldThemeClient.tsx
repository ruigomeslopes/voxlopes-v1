'use client';
import {useEffect} from 'react';

// Mirrors the old WorldTheme effect: set on mount, restore prior value on
// unmount. On first SSG load the inline script already set it (no flash);
// this re-affirms and, critically, clears it when leaving the world via SPA nav.
export function WorldThemeClient({theme}: {theme: string}) {
  useEffect(() => {
    const el = document.documentElement;
    const prev = el.getAttribute('data-theme');
    el.setAttribute('data-theme', theme);
    return () => {
      if (prev === null) el.removeAttribute('data-theme');
      else el.setAttribute('data-theme', prev);
    };
  }, [theme]);
  return null;
}
