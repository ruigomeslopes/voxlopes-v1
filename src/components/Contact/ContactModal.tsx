'use client';

import {useEffect, useRef} from 'react';
import {motion} from 'motion/react';
import {useTranslations} from 'next-intl';
import {X} from 'lucide-react';
import {SocialLinks} from './SocialLinks';
import {ContactForm} from './ContactForm';

type Props = {
  trigger: HTMLElement | null;
  reduced: boolean;
  onClose: () => void;
};

export function ContactModal({trigger, reduced, onClose}: Props) {
  const t = useTranslations('Contact');
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initialFocus = panelRef.current?.querySelector<HTMLElement>(
      'input, textarea, button, [href]'
    );
    (initialFocus ?? panelRef.current)?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
        trigger?.focus();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (f.length === 0) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [trigger, onClose]);

  return (
    <motion.div
      data-testid="contact-backdrop"
      onClick={onClose}
      initial={{opacity: 0}}
      animate={{opacity: 1}}
      transition={{duration: 0.15}}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('title')}
        tabIndex={-1}
        data-testid="contact-modal"
        onClick={(e) => e.stopPropagation()}
        initial={reduced ? {opacity: 0} : {opacity: 0, scale: 0.96}}
        animate={reduced ? {opacity: 1} : {opacity: 1, scale: 1}}
        transition={reduced ? {duration: 0.12} : {type: 'spring', stiffness: 360, damping: 30}}
        className="relative w-full max-w-2xl rounded-2xl border border-border bg-surface/95 p-6 shadow-xl backdrop-blur-xl focus:outline-none"
      >
        <button
          type="button"
          data-testid="contact-close"
          aria-label={t('close')}
          onClick={onClose}
          className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X className="size-5" aria-hidden />
        </button>

        <h2 className="mb-1 text-lg font-semibold text-text">{t('title')}</h2>
        <p className="mb-5 text-sm text-text-muted">{t('intro')}</p>

        <div className="grid gap-6 md:grid-cols-2">
          <SocialLinks />
          <ContactForm onClose={onClose} />
        </div>
      </motion.div>
    </motion.div>
  );
}
