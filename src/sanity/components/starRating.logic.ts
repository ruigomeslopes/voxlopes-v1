/** Per-star filled state for `value` over `max` stars. */
export function starFill(value: number | undefined, max: number): boolean[] {
  const v = Math.max(0, Math.min(value ?? 0, max));
  return Array.from({length: max}, (_, i) => i < v);
}

/** Clicking star `clicked` (1-based): set it, or clear if it equals the current value. */
export function nextValue(clicked: number, current: number | undefined): number | undefined {
  return clicked === current ? undefined : clicked;
}
