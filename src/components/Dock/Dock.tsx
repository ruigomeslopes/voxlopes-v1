'use client';

import {useState} from 'react';
import {DockBar} from './DockBar';
import {MobileDock} from './MobileDock';
import {useDockState} from './useDockState';
import type {DockAction} from './dock-items';
import {SettingsPopover} from '@/components/Settings/SettingsPopover';
import {ContactModal} from '@/components/Contact/ContactModal';
import {HERO_SENTINEL_ID} from '@/components/Home/hero-sentinel';

export function Dock() {
  const {mode, hidden, heroBottomOffset} = useDockState(HERO_SENTINEL_ID);
  // Read once on the client (Dock renders null on the server / first paint).
  const [reduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [panel, setPanel] = useState<{action: DockAction; anchor: HTMLElement} | null>(null);

  function handleAction(action: DockAction, trigger: HTMLElement) {
    setPanel((prev) => (prev?.action === action ? null : {action, anchor: trigger}));
  }

  if (!mode) return null; // not measured yet — avoids SSR/hydration flash

  // Placement: scrolled top bar opens downward; everything else opens upward.
  const placement = mode === 'desktop-bar' ? 'below' : 'above';

  const dock = (() => {
    switch (mode) {
      case 'desktop-hero':
        return (
          <DockBar
            variant="hero"
            hidden={false}
            reduced={reduced}
            onAction={handleAction}
            heroBottomOffset={heroBottomOffset}
          />
        );
      case 'desktop-bar':
        return (
          <DockBar
            variant="bar"
            hidden={hidden}
            reduced={reduced}
            onAction={handleAction}
            heroBottomOffset={heroBottomOffset}
          />
        );
      case 'mobile-hero':
        return <MobileDock variant="hero" reduced={reduced} onAction={handleAction} />;
      case 'mobile-fab':
        return <MobileDock variant="fab" reduced={reduced} onAction={handleAction} />;
    }
  })();

  return (
    <>
      {dock}
      {panel?.action === 'settings' && (
        <SettingsPopover
          anchor={panel.anchor}
          placement={placement}
          reduced={reduced}
          onClose={() => setPanel(null)}
        />
      )}
      {panel?.action === 'contact' && (
        <ContactModal
          trigger={panel.anchor}
          reduced={reduced}
          onClose={() => setPanel(null)}
        />
      )}
    </>
  );
}
