import {Link} from '@/i18n/navigation';
import type {GameCard} from './videojogos';

export function QuestLog({games, emptyLabel}: {games: GameCard[]; emptyLabel: string}) {
  if (!games.length) return <p className="text-text-muted" data-testid="quest-log-empty">{emptyLabel}</p>;
  return (
    <ol data-testid="quest-log" className="space-y-2 font-mono-hud">
      {games.map((g, i) => (
        <li key={g.slug}>
          <Link href={{pathname: '/videojogos/[slug]', params: {slug: g.slug}}}
            data-testid="quest-item"
            className="flex items-center gap-4 rounded-lg border border-border bg-surface/50 px-4 py-3 text-text transition hover:border-[color:var(--accent-world,var(--accent))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <span className="tabular-nums" style={{color: 'var(--accent-world, var(--accent))'}}>{String(i + 1).padStart(2, '0')}</span>
            <span className="flex-1">{g.title}</span>
            {!!g.platforms?.length && <span className="text-xs text-text-muted">{g.platforms[0]}</span>}
          </Link>
        </li>
      ))}
    </ol>
  );
}
