// src/components/Viagens/WishlistDestinations.tsx
import type {VisitedPlace} from './viagens';

export function WishlistDestinations({places, emptyLabel}: {places: VisitedPlace[]; emptyLabel: string}) {
  if (!places.length) return <p className="text-text-muted" data-testid="wishlist-empty">{emptyLabel}</p>;
  return (
    <ul data-testid="wishlist-destinations" className="grid gap-3 sm:grid-cols-2">
      {places.map((p) => (
        <li key={p.name} className="flex items-baseline justify-between rounded-xl border border-dashed border-[color:var(--accent-world,var(--accent))]/40 bg-surface/40 px-4 py-3">
          <div>
            <p className="font-display text-base text-text">{p.name}</p>
            <p className="text-sm text-text-muted">{p.country}</p>
          </div>
          {p.continent && <span className="font-mono-hud text-xs uppercase tracking-widest text-text-muted">{p.continent}</span>}
        </li>
      ))}
    </ul>
  );
}
