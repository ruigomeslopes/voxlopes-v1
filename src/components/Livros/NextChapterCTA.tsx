import {Link} from '@/i18n/navigation';

export function NextChapterCTA({label, sub}: {label: string; sub: string}) {
  return (
    <section data-testid="next-chapter-cta" className="py-16 text-center">
      <Link
        href={{pathname: '/publicacoes', query: {categoria: 'livros'}}}
        data-testid="next-chapter-start"
        className="inline-block rounded-xl border border-[color:var(--accent-world,var(--accent))] px-10 py-5 font-mono-hud text-2xl uppercase tracking-[0.3em] text-accent-world shadow-[0_0_50px_-10px_var(--accent-world,var(--accent))] transition hover:bg-[color:var(--accent-world,var(--accent))] hover:text-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-safe:animate-pulse"
      >
        {label}
      </Link>
      <p className="mt-3 font-mono-hud text-xs uppercase tracking-widest text-text-muted">{sub}</p>
    </section>
  );
}
