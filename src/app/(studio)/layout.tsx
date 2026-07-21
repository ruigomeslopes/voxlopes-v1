export const metadata = {title: 'voxlopes Studio'};

export default function StudioLayout({children}: {children: React.ReactNode}) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. ColorZilla, Scribe)
    // mutate <html>/<body> before hydration; harmless, but noisy in dev.
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
