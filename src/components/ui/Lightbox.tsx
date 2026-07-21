'use client';
import Image from 'next/image';
import {useEffect, useRef} from 'react';
import {urlFor} from '@/sanity/image';
import type {Capture} from '@/components/Videojogos/videojogos';

export function wrapIndex(current: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return (current + delta + length) % length;
}

type Labels = {close: string; of: string; prev: string; next: string};

export function Lightbox({
  captures, index, onIndexChange, onClose, labels
}: {
  captures: Capture[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
  labels: Labels;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Mount-only: scroll lock + focus management + Tab trap + Escape.
  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusable = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])'
        ) ?? []
      ).filter((el) => !el.hasAttribute('disabled'));

    (focusable()[0] ?? panelRef.current)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const els = focusable();
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      trigger?.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Arrow navigation: re-subscribes on index change so it uses the live index.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onIndexChange(wrapIndex(index, 1, captures.length));
      else if (e.key === 'ArrowLeft') onIndexChange(wrapIndex(index, -1, captures.length));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [index, captures.length, onIndexChange]);

  const cap = captures[index];
  if (!cap) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={cap.gameTitle}
      data-testid="lightbox"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={panelRef} tabIndex={-1} className="relative max-h-full w-full max-w-5xl focus:outline-none">
        <button
          type="button"
          onClick={onClose}
          aria-label={labels.close}
          data-testid="lightbox-close"
          className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-lg bg-surface/80 text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          ✕
        </button>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border">
          <Image
            src={urlFor(cap.image).width(1600).fit('max').auto('format').url()}
            alt={cap.alt}
            fill
            sizes="100vw"
            className="object-contain"
            placeholder={cap.image?.lqip ? 'blur' : 'empty'}
            blurDataURL={cap.image?.lqip ?? undefined}
          />
        </div>
        <div className="mt-3 flex items-center justify-between font-mono-hud text-sm text-text">
          <button type="button" onClick={() => onIndexChange(wrapIndex(index, -1, captures.length))}
            aria-label={labels.prev} data-testid="lightbox-prev" className="px-2">←</button>
          <span data-testid="lightbox-hud" className="text-center">
            {cap.gameTitle}{cap.platform ? ` · ${cap.platform}` : ''}
            {cap.caption ? ` · ${cap.caption}` : ''}
            {' · '}{index + 1} {labels.of} {captures.length}
          </span>
          <button type="button" onClick={() => onIndexChange(wrapIndex(index, 1, captures.length))}
            aria-label={labels.next} data-testid="lightbox-next" className="px-2">→</button>
        </div>
      </div>
    </div>
  );
}
