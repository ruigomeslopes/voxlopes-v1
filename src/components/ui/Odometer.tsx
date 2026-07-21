'use client';
import {useRef, useState} from 'react';

// Pure: the integer values shown across `steps` frames (ease-out), ending at target.
export function odometerFrames(target: number, steps: number): number[] {
  if (steps <= 1) return [target];
  const frames: number[] = [];
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
    frames.push(Math.round(target * eased));
  }
  frames[frames.length - 1] = target;
  return frames;
}

const ODOMETER_STEPS = 30;

export function Odometer({
  value, label, suffix = '', testId, color = 'var(--accent-world, var(--accent))'
}: {value: number; label: string; suffix?: string; testId?: string; color?: string}) {
  const [display, setDisplay] = useState(0);
  const done = useRef(false);

  // Observe via a ref callback (avoids useEffect per the project's
  // set-state-in-effect rule). React 19 runs the returned function on cleanup.
  function mount(node: HTMLDivElement | null) {
    if (!node) return;
    // Reduced-motion: skip the animation, jump straight to the final value.
    // Done post-mount (not in useState init) so server + client first paint
    // both render 0 — no hydration mismatch.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !done.current) {
        done.current = true;
        const frames = odometerFrames(value, ODOMETER_STEPS);
        let i = 0;
        const tick = () => {
          setDisplay(frames[i]);
          if (++i < frames.length) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, {threshold: 0.4});
    io.observe(node);
    return () => io.disconnect();
  }

  return (
    <div ref={mount} data-testid={testId} className="text-center">
      <div
        className="font-mono-hud text-4xl font-bold tabular-nums sm:text-5xl"
        style={{color}}
      >
        {display}{suffix}
      </div>
      <div className="mt-1 font-mono-hud text-xs uppercase tracking-widest text-text-muted">{label}</div>
    </div>
  );
}
