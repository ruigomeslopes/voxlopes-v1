'use client';
import {useRef, useState, type ReactNode} from 'react';

export type CarouselItem = {key: string; node: ReactNode};

// Horizontal scroll-snap track. The centered item gets the "lit" treatment
// (full opacity + scale); neighbours dim (opacity/blur/grayscale).
// Reduced-motion: no transform/blur/grayscale; plain scroll, all items full.
export function Carousel({items, label, testId}: {items: CarouselItem[]; label: string; testId?: string}) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  // Init `true` so SSR/first paint renders all items un-dimmed (no flash of
  // dimmed items before JS); the ref callback then sets the real value.
  const [reduce, setReduce] = useState(true);

  // Register the scroll listener + read reduced-motion via a ref callback
  // (avoids useEffect per the project's set-state-in-effect rule).
  // React 19 runs the returned function on cleanup.
  function mount(node: HTMLUListElement | null) {
    trackRef.current = node;
    if (!node) return;
    setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const onScroll = () => {
      const mid = node.scrollLeft + node.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      Array.from(node.children).forEach((li, i) => {
        const el = li as HTMLElement;
        const center = el.offsetLeft + el.offsetWidth / 2;
        const d = Math.abs(center - mid);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      setActive(best);
    };
    onScroll();
    node.addEventListener('scroll', onScroll, {passive: true});
    return () => node.removeEventListener('scroll', onScroll);
  }

  const scrollTo = (i: number) => {
    const track = trackRef.current;
    const el = track?.children[i] as HTMLElement | undefined;
    if (!track || !el) return;
    track.scrollTo({
      left: el.offsetLeft - (track.clientWidth - el.offsetWidth) / 2,
      behavior: reduce ? 'auto' : 'smooth'
    });
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollTo(Math.min(active + 1, items.length - 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollTo(Math.max(active - 1, 0));
    }
  };

  return (
    <div data-testid={testId} role="group" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={mount}
        tabIndex={0}
        onKeyDown={onKey}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it, i) => {
          const lit = i === active;
          const dim = !reduce && !lit;
          return (
            <li
              key={it.key}
              data-testid="carousel-item"
              data-active={lit ? 'true' : 'false'}
              aria-roledescription="slide"
              className={
                'snap-center shrink-0 transition-all duration-300 motion-reduce:transition-none ' +
                (dim ? 'scale-95 opacity-40 blur-[1px] grayscale' : 'scale-100 opacity-100')
              }
            >
              {it.node}
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex justify-center gap-2" aria-hidden="true">
        {items.map((it, i) => (
          <button
            key={it.key}
            type="button"
            onClick={() => scrollTo(i)}
            className={'size-2 rounded-full transition ' + (i === active ? 'bg-accent-world' : 'bg-text-muted/40')}
            tabIndex={-1}
          />
        ))}
      </div>
    </div>
  );
}
