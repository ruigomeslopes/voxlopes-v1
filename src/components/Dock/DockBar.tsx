'use client';

import {motion, useMotionValue} from 'motion/react';
import {useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {DOCK_ITEMS, type DockAction} from './dock-items';
import {activeCategoryFromPathname, dockIconPresentation} from './dock-icon-style';
import {MagnifyItem} from './MagnifyItem';

type Props = {
  variant: 'hero' | 'bar';
  hidden: boolean;
  reduced: boolean;
  onAction: (action: DockAction, trigger: HTMLElement) => void;
  heroBottomOffset?: number;
};

const SURFACE =
  'flex items-end gap-1 rounded-3xl border border-border bg-surface/80 shadow-xl backdrop-blur-xl';

export function DockBar({variant, hidden, reduced, onAction, heroBottomOffset}: Props) {
  const t = useTranslations('Dock');
  const mouseX = useMotionValue(Number.POSITIVE_INFINITY);
  const hero = variant === 'hero';
  const pathname = usePathname();
  const activeCategory = activeCategoryFromPathname(pathname);

  return (
    <motion.nav
      data-testid="dock"
      data-variant={variant}
      aria-label={t('label')}
      onMouseMove={(e) => hero && mouseX.set(e.clientX)}
      onMouseLeave={() => mouseX.set(Number.POSITIVE_INFINITY)}
      initial={false}
      animate={{y: hidden ? -120 : 0, opacity: hidden ? 0 : 1}}
      transition={
        reduced
          ? {duration: 0.15}
          : {type: 'spring', stiffness: 400, damping: 32}
      }
      style={hero && heroBottomOffset != null ? {bottom: heroBottomOffset} : undefined}
      className={[
        'fixed left-1/2 z-50 -translate-x-1/2',
        SURFACE,
        hero ? 'bottom-8 px-4 py-3' : 'top-4 px-3 py-2'
      ].join(' ')}
    >
      {DOCK_ITEMS.map((item) => {
        const Icon = item.icon;
        const {className, style} = dockIconPresentation(item, activeCategory);
        const icon = (
          <Icon
            className={['size-6', 'transition-colors', className].filter(Boolean).join(' ')}
            style={style}
            aria-hidden
          />
        );
        const control = item.href ? (
          <Link
            href={item.href as never}
            aria-label={t(item.labelKey)}
            title={t(item.labelKey)}
            className="flex size-full items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {icon}
          </Link>
        ) : (
          <button
            type="button"
            aria-label={t(item.labelKey)}
            title={t(item.labelKey)}
            onClick={(e) => onAction(item.action!, e.currentTarget)}
            className="flex size-full items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {icon}
          </button>
        );

        return hero ? (
          <MagnifyItem key={item.id} mouseX={mouseX} reduced={reduced}>
            {control}
          </MagnifyItem>
        ) : (
          <div
            key={item.id}
            className="flex size-9 items-center justify-center"
          >
            {control}
          </div>
        );
      })}
    </motion.nav>
  );
}
