'use client';

import {useState} from 'react';
import {ArrowDown} from 'lucide-react';
import {scrollAffordanceState, type ScrollAffordance as State} from './scroll-affordance';

export function ScrollAffordance() {
  const [reduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [state, setState] = useState<State>('none');

  // Register listeners via a ref callback (avoids useEffect per the project's
  // set-state-in-effect rule). React 19 runs the returned function on cleanup.
  function mount(node: HTMLDivElement | null) {
    if (!node) return;
    const update = () =>
      setState(
        scrollAffordanceState({
          scrollY: window.scrollY,
          viewportH: window.innerHeight,
          docH: document.documentElement.scrollHeight
        })
      );
    update();
    window.addEventListener('scroll', update, {passive: true});
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }

  return (
    <div ref={mount} aria-hidden={state === 'none'}>
      {state === 'hint' && (
        <div
          data-testid="scroll-hint"
          className="pointer-events-none fixed bottom-12 left-1/2 z-40 -translate-x-1/2 text-text-muted"
        >
          <ArrowDown className={`size-8 ${reduced ? '' : 'occasional-bounce'}`} aria-hidden />
        </div>
      )}
    </div>
  );
}
