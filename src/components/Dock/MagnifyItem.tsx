'use client';

import {useRef} from 'react';
import {
  motion,
  useSpring,
  useTransform,
  type MotionValue
} from 'motion/react';

const BASE = 48;
const MAX = 62;
const RANGE = 140;

type Props = {
  mouseX: MotionValue<number>;
  reduced: boolean;
  children: React.ReactNode;
};

export function MagnifyItem({mouseX, reduced, children}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const distance = useTransform(mouseX, (x) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return RANGE;
    return x - (rect.left + rect.width / 2);
  });

  const widthRaw = useTransform(distance, [-RANGE, 0, RANGE], [BASE, MAX, BASE]);
  const width = useSpring(widthRaw, {stiffness: 320, damping: 24, mass: 0.2});

  return (
    <motion.div
      ref={ref}
      style={{width: reduced ? BASE : width}}
      className="flex aspect-square items-center justify-center"
    >
      {children}
    </motion.div>
  );
}
