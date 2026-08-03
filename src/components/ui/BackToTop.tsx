'use client';

import {useEffect, useState} from 'react';
import {ArrowUp} from 'lucide-react';
import {useTranslations} from 'next-intl';
import {usePathname} from '@/i18n/navigation';
import {computeHeroVisible, HERO_DOCK_TOP_OVERSHOOT} from '@/components/Dock/dock-state';
import {HERO_SENTINEL_ID} from '@/components/Home/hero-sentinel';
import {showBackToTop} from './back-to-top';

export function BackToTop() {
  const t = useTranslations('Common');
  const [visible, setVisible] = useState(false);
  // Lives in the shared locale layout like the Dock, so it never unmounts
  // across client-side navigation — re-run on every route change for the
  // same reason useDockState does (see its comment): otherwise this would
  // keep watching a sentinel left over from whichever page loaded first.
  const pathname = usePathname();

  useEffect(() => {
    const sentinel = document.getElementById(HERO_SENTINEL_ID);
    if (!sentinel) {
      // No Hero on this page (thematic/article pages) — fall back to the
      // generic "scrolled past ~60% of a viewport" heuristic.
      const check = () =>
        setVisible(showBackToTop({scrollY: window.scrollY, viewportH: window.innerHeight}));
      check();
      window.addEventListener('scroll', check, {passive: true});
      window.addEventListener('resize', check, {passive: true});
      return () => {
        window.removeEventListener('scroll', check);
        window.removeEventListener('resize', check);
      };
    }

    // On a page with a Hero, key off the exact same signal as the Dock (see
    // useDockState.ts's comment on `heroHandoffScrollLimit`, including why
    // HERO_DOCK_TOP_OVERSHOOT is subtracted) so the arrow appears at the
    // precise moment the Dock hands off from its hero state to the scrolled
    // bar — a synchronous scrollY comparison against a cached, document-
    // relative measurement, not an IntersectionObserver: the observer's
    // callback is asynchronous and can noticeably lag behind a fast real
    // scroll gesture, which would desync it from the Dock now that the Dock
    // uses the same synchronous check.
    let heroHandoffScrollLimit = 0;
    const measure = () => {
      heroHandoffScrollLimit =
        sentinel.getBoundingClientRect().top + window.scrollY - HERO_DOCK_TOP_OVERSHOOT;
    };
    const recompute = () => {
      const y = window.scrollY;
      setVisible(!computeHeroVisible(y, y < heroHandoffScrollLimit));
    };
    const onResize = () => {
      measure();
      recompute();
    };

    measure();
    recompute();
    window.addEventListener('scroll', recompute, {passive: true});
    window.addEventListener('resize', onResize, {passive: true});
    return () => {
      window.removeEventListener('scroll', recompute);
      window.removeEventListener('resize', onResize);
    };
  }, [pathname]);

  if (!visible) return null;

  const toTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top: 0, behavior: reduced ? 'auto' : 'smooth'});
  };

  return (
    <button
      type="button"
      data-testid="back-to-top"
      aria-label={t('backToTop')}
      onClick={toTop}
      className="fixed bottom-20 right-6 z-40 grid size-11 place-items-center rounded-full text-on-accent shadow-lg transition-[filter] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none sm:bottom-6"
      style={{backgroundColor: 'var(--accent-world, var(--accent))'}}
    >
      <ArrowUp className="size-5" aria-hidden />
    </button>
  );
}
