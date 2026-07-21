import {ImageResponse} from 'next/og';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {OG_ACCENT, SITE_NAME, type OgTheme} from '@/lib/site';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const {searchParams} = new URL(req.url);
  const title = (searchParams.get('title') || SITE_NAME).slice(0, 120);
  const theme = (searchParams.get('theme') ?? 'default') as OgTheme;
  const accent = OG_ACCENT[theme] ?? OG_ACCENT.default;

  // NOTE: must be a STATIC font instance — satori cannot parse variable fonts
  // (the variable Fraunces throws "Cannot read properties of undefined").
  let fonts;
  try {
    const data = await readFile(join(process.cwd(), 'src/app/og/Fraunces-SemiBold.ttf'));
    fonts = [{name: 'Fraunces', data, weight: 600 as const, style: 'normal' as const}];
  } catch {
    fonts = undefined;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
          justifyContent: 'space-between', padding: '80px',
          background: accent, color: '#FCF8F7',
          fontFamily: fonts ? 'Fraunces' : 'sans-serif'
        }}
      >
        <div style={{fontSize: 32, opacity: 0.85}}>{SITE_NAME}</div>
        <div style={{fontSize: 68, lineHeight: 1.1, maxWidth: '900px'}}>{title}</div>
        <div style={{fontSize: 28, opacity: 0.85}}>Rui Lopes</div>
      </div>
    ),
    {width: 1200, height: 630, fonts, headers: {'cache-control': 'public, max-age=86400, s-maxage=604800'}}
  );
}
