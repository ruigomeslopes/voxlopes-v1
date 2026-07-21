import type {StadiumVisit} from './futebol';

export function WishlistTargets({visits, emptyLabel}: {visits: StadiumVisit[]; emptyLabel: string}) {
  if (!visits.length) return <p className="text-text-muted" data-testid="wishlist-empty">{emptyLabel}</p>;
  return (
    <ul data-testid="wishlist-targets" className="space-y-3">
      {visits.map((v) => (
        <li key={v.stadium} className="flex items-baseline justify-between rounded-xl border border-border bg-surface/60 px-4 py-3">
          <div>
            <p className="font-display text-base text-text">{v.stadium}</p>
            <p className="text-sm text-text-muted">{v.club}</p>
          </div>
          <span className="font-mono-hud text-xs uppercase tracking-widest text-text-muted">{v.country}</span>
        </li>
      ))}
    </ul>
  );
}
