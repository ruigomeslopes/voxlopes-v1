'use client';

import {ThemeProvider as NextThemesProvider} from 'next-themes';

// next-themes injects an inline anti-FOUC <script>; React 19 dev mode emits a
// benign false-positive warning for it ("Encountered a script tag…") that Next
// surfaces as a blocking dev overlay. next-themes 0.4.6 is the latest/unmaintained
// (see next-themes#387), so suppress just that one message in dev. No prod effect.
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  const original = console.error;
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('Encountered a script tag')) return;
    original(...args);
  };
}

export function ThemeProvider({children}: {children: React.ReactNode}) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="dark" enableSystem>
      {children}
    </NextThemesProvider>
  );
}
