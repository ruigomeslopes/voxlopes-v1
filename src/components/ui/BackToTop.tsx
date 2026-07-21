'use client';

import {useEffect, useState} from 'react';
import {ArrowUp} from 'lucide-react';
import {useTranslations} from 'next-intl';
import {showBackToTop} from './back-to-top';

export function BackToTop() {
  const t = useTranslations('Common');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const check = () => setVisible(showBackToTop({scrollY: window.scrollY, viewportH: window.innerHeight}));
    check();
    window.addEventListener('scroll', check, {passive: true});
    window.addEventListener('resize', check, {passive: true});
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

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
