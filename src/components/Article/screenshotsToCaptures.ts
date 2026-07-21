import type {Capture} from '@/components/Videojogos/videojogos';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Screenshot = {asset?: {_ref?: string}; alt?: string; caption?: string} & Record<string, any>;

/** Map gameMeta.screenshots[] to the shared Capture[] the Lightbox consumes. */
export function screenshotsToCaptures(
  screenshots: Screenshot[] | undefined,
  opts: {title: string; slug: string; platform?: string}
): Capture[] {
  if (!screenshots?.length) return [];
  return screenshots
    .filter((s) => s?.asset?._ref)
    .map((s) => ({
      image: s,
      alt: s.alt ?? '',
      caption: s.caption,
      gameTitle: opts.title,
      platform: opts.platform,
      slug: opts.slug
    }));
}
