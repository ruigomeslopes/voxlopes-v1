// src/components/Viagens/TravelLedger.tsx
import {Odometer} from '@/components/ui/Odometer';
import type {PlaceAggregate} from './viagens';

type Labels = {locais: string; paises: string; continentes: string; wishlist: string};

export function TravelLedger({stats, labels}: {stats: PlaceAggregate; labels: Labels}) {
  return (
    <div
      data-testid="travel-ledger"
      className="grid grid-cols-2 gap-6 rounded-2xl border border-border bg-surface/60 p-6 sm:grid-cols-4"
    >
      <Odometer value={stats.locais} label={labels.locais} testId="ledger-locais" />
      <Odometer value={stats.paises} label={labels.paises} testId="ledger-paises" />
      <Odometer value={stats.continentes} label={labels.continentes} testId="ledger-continentes" />
      <Odometer value={stats.wishlist} label={labels.wishlist} testId="ledger-wishlist" />
    </div>
  );
}
