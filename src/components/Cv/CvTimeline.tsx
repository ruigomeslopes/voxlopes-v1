import {sortByStartDesc, type DatedEntry} from './timeline';

type Entry = DatedEntry & {description?: string};
type Props = {title: string; entries: Entry[]; renderHeading: (e: Entry) => string; presentLabel: string};

export function CvTimeline({title, entries, renderHeading, presentLabel}: Props) {
  if (!entries?.length) return null;
  return (
    <section className="mb-10" data-testid="cv-timeline">
      <h2 className="mb-4 font-display text-2xl text-text">{title}</h2>
      <ol className="ml-2 border-l-2 border-accent/50 pl-5">
        {sortByStartDesc(entries).map((e, i) => {
          const dateLabel = e.start
            ? (e.end ? `${e.start}–${e.end}` : `${e.start} – ${presentLabel}`)
            : (e.end ?? '');
          return (
            <li key={i} className="relative mb-6 last:mb-0">
              <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-accent shadow-[0_0_10px_-1px_var(--accent)]" aria-hidden />
              <p className="text-sm text-text-muted">{dateLabel}</p>
              <p className="font-medium text-text">{renderHeading(e)}</p>
              {e.description && <p className="mt-1 text-sm text-text-muted">{e.description}</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
