'use client';

import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {motion} from 'motion/react';
import {useTranslations} from 'next-intl';
import {ThemeToggle} from './ThemeToggle';
import {AccentPicker} from './AccentPicker';
import {LanguageToggle} from './LanguageToggle';

type Props = {
  anchor: HTMLElement;
  placement: 'above' | 'below';
  reduced: boolean;
  onClose: () => void;
};

const PANEL_WIDTH = 256; // px
const GAP = 12;

export function SettingsPopover({anchor, placement, reduced, onClose}: Props) {
  const t = useTranslations('Settings');
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{top: number; left: number}>({top: 0, left: 0});

  // Position relative to the anchor, clamped to the viewport.
  useLayoutEffect(() => {
    function place() {
      const r = anchor.getBoundingClientRect();
      const left = Math.min(
        Math.max(GAP, r.left + r.width / 2 - PANEL_WIDTH / 2),
        window.innerWidth - PANEL_WIDTH - GAP
      );
      const height = ref.current?.offsetHeight ?? 0;
      const rawTop = placement === 'below' ? r.bottom + GAP : r.top - GAP - height;
      const top = Math.max(GAP, rawTop);
      setPos({top, left});
    }
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [anchor, placement]);

  // Dismissal: click-outside + Escape. Focus the panel on open. Trap Tab.
  useEffect(() => {
    const firstFocusable = ref.current?.querySelector<HTMLElement>(
      'button, [href], input, [tabindex]:not([tabindex="-1"])'
    );
    (firstFocusable ?? ref.current)?.focus();
    function onPointerDown(e: PointerEvent) {
      if (
        ref.current &&
        !ref.current.contains(e.target as Node) &&
        !anchor.contains(e.target as Node)
      ) {
        onClose();
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
        anchor.focus();
        return;
      }
      if (e.key === 'Tab' && ref.current) {
        const focusables = ref.current.querySelectorAll<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [anchor, onClose]);

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-label={t('title')}
      aria-modal="true"
      tabIndex={-1}
      data-testid="settings-popover"
      initial={reduced ? {opacity: 0} : {opacity: 0, scale: 0.96}}
      animate={reduced ? {opacity: 1} : {opacity: 1, scale: 1}}
      transition={reduced ? {duration: 0.12} : {type: 'spring', stiffness: 400, damping: 30}}
      style={{top: pos.top, left: pos.left, width: PANEL_WIDTH}}
      className="fixed z-50 flex flex-col gap-4 rounded-2xl border border-border bg-surface/90 p-4 shadow-xl backdrop-blur-xl focus:outline-none"
    >
      <h2 className="text-sm font-semibold text-text">{t('title')}</h2>
      <ThemeToggle />
      <AccentPicker />
      <LanguageToggle />
    </motion.div>
  );
}
