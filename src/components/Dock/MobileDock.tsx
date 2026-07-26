'use client';

import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {useTranslations} from 'next-intl';
import {Menu, X} from 'lucide-react';
import {Link, usePathname} from '@/i18n/navigation';
import {DOCK_ITEMS, type DockAction, type DockItem} from './dock-items';
import {activeCategoryFromPathname, dockIconPresentation} from './dock-icon-style';
import type {Category} from '@/sanity/category';

type Props = {
  variant: 'hero' | 'fab';
  reduced: boolean;
  onAction: (action: DockAction, trigger: HTMLElement) => void;
};

function ItemControl({
  item,
  label,
  activeCategory,
  onAction
}: {
  item: DockItem;
  label: string;
  activeCategory: Category | undefined;
  onAction: (action: DockAction, trigger: HTMLElement) => void;
}) {
  const Icon = item.icon;
  const {className, style} = dockIconPresentation(item, activeCategory);
  const icon = (
    <Icon
      className={['size-6', 'transition-colors', className].filter(Boolean).join(' ')}
      style={style}
      aria-hidden
    />
  );
  const cls =
    'flex size-11 items-center justify-center rounded-full border border-border bg-surface/80 shadow-md backdrop-blur-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
  return item.href ? (
    <Link href={item.href as never} aria-label={label} title={label} className={cls}>
      {icon}
    </Link>
  ) : (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => onAction(item.action!, e.currentTarget)}
      className={cls}
    >
      {icon}
    </button>
  );
}

export function MobileDock({variant, reduced, onAction}: Props) {
  const t = useTranslations('Dock');
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const activeCategory = activeCategoryFromPathname(pathname);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        fabRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (variant === 'hero') {
    return (
      <nav
        data-testid="dock"
        data-variant="mobile-hero"
        aria-label={t('label')}
        className="fixed right-3 top-1/2 z-50 flex -translate-y-1/2 flex-col gap-2"
      >
        {DOCK_ITEMS.map((item) => (
          <ItemControl
            key={item.id}
            item={item}
            label={t(item.labelKey)}
            activeCategory={activeCategory}
            onAction={onAction}
          />
        ))}
      </nav>
    );
  }

  // variant === 'fab'
  return (
    <nav
      ref={navRef}
      data-testid="dock"
      data-variant="mobile-fab"
      aria-label={t('label')}
      className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            data-testid="dock-fab-list"
            className="flex flex-col-reverse items-end gap-2"
            initial={reduced ? {opacity: 0} : {opacity: 0, y: 8}}
            animate={reduced ? {opacity: 1} : {opacity: 1, y: 0}}
            exit={reduced ? {opacity: 0} : {opacity: 0, y: 8}}
          >
            {DOCK_ITEMS.map((item) => (
              <ItemControl
                key={item.id}
                item={item}
                label={t(item.labelKey)}
                activeCategory={activeCategory}
                onAction={(a, trigger) => {
                  onAction(a, trigger);
                  setOpen(false);
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <button
        ref={fabRef}
        type="button"
        data-testid="dock-fab"
        aria-label={t('menu')}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex size-14 items-center justify-center rounded-full border border-border bg-surface/80 text-text shadow-xl backdrop-blur-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
      </button>
    </nav>
  );
}
