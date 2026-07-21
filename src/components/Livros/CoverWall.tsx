'use client';
import Image from 'next/image';
import {useState} from 'react';
import {urlFor} from '@/sanity/image';
import {Lightbox} from '@/components/ui/Lightbox';
import type {Capture} from '@/components/Videojogos/videojogos';

type Labels = {close: string; of: string; prev: string; next: string};

export function CoverWall({captures, labels}: {captures: Capture[]; labels: Labels}) {
  const [open, setOpen] = useState<number | null>(null);
  if (!captures.length) return null;
  return (
    <>
      <ul data-testid="cover-wall" className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {captures.map((c, i) => (
          <li key={c.slug}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              data-testid="cover-thumb"
              className="group relative block aspect-[3/4] w-full overflow-hidden rounded-xl border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Image
                src={urlFor(c.image).width(400).fit('max').auto('format').url()}
                alt={c.alt}
                fill
                sizes="(max-width: 640px) 33vw, 20vw"
                className="object-cover transition group-hover:scale-105 motion-reduce:transition-none"
                placeholder={c.image?.lqip ? 'blur' : 'empty'}
                blurDataURL={c.image?.lqip ?? undefined}
              />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <Lightbox captures={captures} index={open} onIndexChange={setOpen} onClose={() => setOpen(null)} labels={labels} />
      )}
    </>
  );
}
