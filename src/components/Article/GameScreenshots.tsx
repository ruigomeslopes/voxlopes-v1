'use client';
import {useState} from 'react';
import Image from 'next/image';
import {useTranslations} from 'next-intl';
import {urlFor} from '@/sanity/image';
import {Lightbox} from '@/components/ui/Lightbox';
import {screenshotsToCaptures} from './screenshotsToCaptures';

type Props = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  screenshots: any[] | undefined;
  title: string;
  slug: string;
  platform?: string;
};

export function GameScreenshots({screenshots, title, slug, platform}: Props) {
  const t = useTranslations('Article');
  const captures = screenshotsToCaptures(screenshots, {title, slug, platform});
  const [open, setOpen] = useState<number | null>(null);
  if (!captures.length) return null;

  return (
    <div data-testid="game-screenshots" className="mt-3 grid grid-cols-3 gap-2">
      {captures.map((cap, i) => (
        <button
          key={i}
          type="button"
          onClick={() => setOpen(i)}
          data-testid="game-screenshot-thumb"
          className="relative aspect-video overflow-hidden rounded-lg border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Image
            src={urlFor(cap.image).width(400).fit('max').auto('format').url()}
            alt={cap.alt}
            fill
            sizes="(max-width: 768px) 33vw, 200px"
            className="object-cover"
          />
        </button>
      ))}
      {open !== null && (
        <Lightbox
          captures={captures}
          index={open}
          onIndexChange={setOpen}
          onClose={() => setOpen(null)}
          labels={{close: t('lightbox.close'), of: t('lightbox.of'), prev: t('lightbox.prev'), next: t('lightbox.next')}}
        />
      )}
    </div>
  );
}
