'use client';

import {useRef, useState} from 'react';
import {odometerFrames} from '@/components/ui/Odometer';
import type {BookAggregate} from './livros';

type Labels = {read: string; reading: string; wishlist: string; pages: string};

const ODOMETER_STEPS = 30;

// Fixed (not theme-token) colours — same reasoning as the LampHero
// nightstand's hardcoded wood tone: these are the vivid, high-contrast
// values from the dark theme's --book-* tokens. The light-theme versions of
// those tokens are tuned as *text* colour on a light page (darker, muted)
// and fail contrast as a solid fill under the near-black pennant numerals —
// verified: light-mode --book-wishlist (#5B43B8) is only ~2.6:1 against
// near-black, well under WCAG AA, vs. ~8:1 with these fixed values.
const PENNANT_COLOR = {
  read: '#FF8A3D',
  reading: '#3DE07B',
  wishlist: '#B69CFF',
  pages: '#FFB347'
} as const;

// One hanging "bookmark ribbon" stat — same count-up-on-scroll behaviour as
// the shared <Odometer> (reuses its pure `odometerFrames` helper), but its
// own component rather than an Odometer variant: the pennant shape is
// specific to this one card, not a pattern the other three world pages
// (which all use plain <Odometer>) have any reason to share.
function Pennant({value, label, color, testId}: {value: number; label: string; color: string; testId?: string}) {
  const [display, setDisplay] = useState(0);
  const done = useRef(false);

  function mount(node: HTMLDivElement | null) {
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !done.current) {
        done.current = true;
        const frames = odometerFrames(value, ODOMETER_STEPS);
        let i = 0;
        const tick = () => {
          setDisplay(frames[i]);
          if (++i < frames.length) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, {threshold: 0.4});
    io.observe(node);
    return () => io.disconnect();
  }

  return (
    <div ref={mount} data-testid={testId} className="flex flex-col items-center">
      <span aria-hidden className="h-4 w-px" style={{background: 'color-mix(in srgb, var(--accent-livros) 70%, transparent)'}} />
      <div
        className="relative flex h-16 w-24 items-center justify-center overflow-hidden sm:h-20 sm:w-28"
        style={{
          background: `linear-gradient(165deg, color-mix(in srgb, ${color} 55%, white) 0%, ${color} 42%, color-mix(in srgb, ${color} 40%, black) 100%)`,
          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)'
        }}
      >
        <span className="font-mono-hud text-2xl font-bold tabular-nums text-[#161311] sm:text-3xl">{display}</span>
      </div>
      <div className="mt-2 font-mono-hud text-xs uppercase tracking-widest text-text-muted">{label}</div>
    </div>
  );
}

export function ReadingLedger({stats, labels, kicker}: {stats: BookAggregate; labels: Labels; kicker: string}) {
  return (
    <div data-testid="reading-ledger" className="rounded-xl border border-border/60 bg-surface/40 px-5 pb-6 pt-4">
      <p className="text-center font-mono-hud text-xs uppercase tracking-[0.2em] text-text-muted">{kicker}</p>
      <div aria-hidden className="relative mt-4 h-3 w-full">
        {/* Soft ambient glow behind the line — a blurred layer, not just a
            box-shadow, for a true wide halo rather than a tight ring. */}
        <div
          className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 blur-md"
          style={{
            background:
              'linear-gradient(90deg, transparent, color-mix(in srgb, var(--accent-livros) 75%, transparent) 50%, transparent)'
          }}
        />
        {/* Crisp bright line on top of the glow. */}
        <div
          className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2"
          style={{
            background:
              'linear-gradient(90deg, transparent, color-mix(in srgb, var(--accent-livros) 90%, white) 50%, transparent)'
          }}
        />
      </div>
      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-8 sm:flex sm:items-start sm:justify-around">
        <Pennant value={stats.read} label={labels.read} color={PENNANT_COLOR.read} testId="ledger-read" />
        <Pennant value={stats.reading} label={labels.reading} color={PENNANT_COLOR.reading} testId="ledger-reading" />
        <Pennant value={stats.wishlist} label={labels.wishlist} color={PENNANT_COLOR.wishlist} testId="ledger-wishlist" />
        <Pennant value={stats.pagesRead} label={labels.pages} color={PENNANT_COLOR.pages} testId="ledger-pages" />
      </div>
    </div>
  );
}
