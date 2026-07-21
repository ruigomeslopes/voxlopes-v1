import type {ReactNode} from 'react';

// Wraps one element in the Nocturno "lit" treatment: accent halo + subtle lift.
// Reduced-motion: the lift transition is dropped (motion-reduce), glow stays (static).
export function Spotlight({children, className = ''}: {children: ReactNode; className?: string}) {
  return (
    <div
      data-testid="spotlight"
      className={
        'relative rounded-2xl shadow-[0_0_60px_-12px_var(--accent-world,var(--accent))] ' +
        'transition-transform duration-300 motion-reduce:transition-none ' +
        className
      }
    >
      {children}
    </div>
  );
}
