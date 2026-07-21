import {WorldThemeClient} from './WorldThemeClient';

// Sets html[data-theme] so --accent-world resolves to the world's neon.
// The inline script runs during HTML parse (before first paint) → no FOUC,
// and stays statically rendered (no headers/cookies). The client child then
// owns set-on-mount + restore-on-unmount so SPA navigation between worlds
// (Dock links, no full reload) updates/clears data-theme correctly.
export function WorldTheme({theme}: {theme: string}) {
  return (
    <>
      <script
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.setAttribute('data-theme',${JSON.stringify(theme)});`
        }}
      />
      <WorldThemeClient theme={theme} />
    </>
  );
}
