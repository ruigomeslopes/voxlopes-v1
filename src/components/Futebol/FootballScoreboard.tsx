// src/components/Futebol/FootballScoreboard.tsx
import {Odometer} from '@/components/ui/Odometer';
import type {StadiumAggregate} from './futebol';

type Labels = {stadiums: string; countries: string; matches: string; goals: string};

export function FootballScoreboard({stats, labels}: {stats: StadiumAggregate; labels: Labels}) {
  return (
    <div
      data-testid="football-scoreboard"
      className="grid grid-cols-2 gap-6 rounded-2xl border border-border bg-surface/60 p-6 sm:grid-cols-4"
    >
      <Odometer value={stats.stadiums} label={labels.stadiums} testId="scoreboard-stadiums" />
      <Odometer value={stats.countries} label={labels.countries} testId="scoreboard-countries" />
      <Odometer value={stats.matches} label={labels.matches} testId="scoreboard-matches" />
      <Odometer value={stats.goals} label={labels.goals} testId="scoreboard-goals" />
    </div>
  );
}
