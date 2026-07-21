export const ACCENTS = ['default', 'livros', 'futebol', 'videojogos', 'viagens'] as const;
export type Accent = (typeof ACCENTS)[number];

export const ACCENT_STORAGE_KEY = 'voxlopes.accent';
export const DEFAULT_ACCENT: Accent = 'default';

export function isAccent(value: unknown): value is Accent {
  return typeof value === 'string' && (ACCENTS as readonly string[]).includes(value);
}

export function readAccent(): Accent | null {
  if (typeof localStorage === 'undefined') return null;
  const stored = localStorage.getItem(ACCENT_STORAGE_KEY);
  return isAccent(stored) ? stored : null;
}

export function writeAccent(accent: Accent): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(ACCENT_STORAGE_KEY, accent);
}

export function applyAccent(accent: Accent): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.accent = accent;
}
