import {Odometer} from '@/components/ui/Odometer';
import type {BookAggregate} from './livros';

type Labels = {read: string; reading: string; wishlist: string; pages: string};

export function ReadingLedger({stats, labels}: {stats: BookAggregate; labels: Labels}) {
  return (
    <div
      data-testid="reading-ledger"
      className="grid grid-cols-2 gap-6 rounded-2xl border border-border bg-surface/60 p-6 sm:grid-cols-4"
    >
      <Odometer value={stats.read} label={labels.read} testId="ledger-read" color="var(--book-read)" />
      <Odometer value={stats.reading} label={labels.reading} testId="ledger-reading" color="var(--book-reading)" />
      <Odometer value={stats.wishlist} label={labels.wishlist} testId="ledger-wishlist" color="var(--book-wishlist)" />
      <Odometer value={stats.pagesRead} label={labels.pages} testId="ledger-pages" />
    </div>
  );
}
