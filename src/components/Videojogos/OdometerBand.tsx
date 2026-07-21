import {Odometer} from '@/components/ui/Odometer';
import type {GameAggregate} from './videojogos';

type Labels = {finished: string; platinums: string; hours: string; backlog: string; hoursSuffix: string};

export function OdometerBand({stats, labels}: {stats: GameAggregate; labels: Labels}) {
  return (
    <div data-testid="odometer-band"
      className="grid grid-cols-2 gap-6 rounded-2xl border border-border bg-surface/60 p-8 backdrop-blur sm:grid-cols-4">
      <Odometer value={stats.finished} label={labels.finished} testId="odo-finished" />
      <Odometer value={stats.platinums} label={labels.platinums} testId="odo-platinums" />
      <Odometer value={stats.hours} label={labels.hours} suffix={labels.hoursSuffix} testId="odo-hours" />
      <Odometer value={stats.backlog} label={labels.backlog} testId="odo-backlog" />
    </div>
  );
}
