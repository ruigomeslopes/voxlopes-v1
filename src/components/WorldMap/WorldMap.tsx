'use client';

import {useMemo, useState} from 'react';
import {geoPath, type GeoPermissibleObjects} from 'd3-geo';
import {feature} from 'topojson-client';
import type {Topology, GeometryCollection} from 'topojson-specification';
import type {Feature, Geometry} from 'geojson';
import worldData from 'world-atlas/countries-110m.json';
import {createProjection, projectPlaces, type Place} from './projection';

const WIDTH = 960;
const HEIGHT = 480;

// Single source of truth for a pin's label, shared by <title>, aria-label and
// the visible <text> tooltip so they can never diverge.
function pinLabel(p: Place): string {
  return `${p.name}${p.year ? ` (${p.year})` : ''}${p.status === 'wishlist' ? ' — wishlist' : ''}`;
}

type Props = {places: Place[]; onSelect?: (place: Place) => void};

export function WorldMap({places, onSelect}: Props) {
  const [hover, setHover] = useState<number | null>(null);

  // Country geometry is module-constant for the fixed 960×480 box — never
  // recompute it when `places` changes.
  const countries = useMemo(() => {
    const projection = createProjection(WIDTH, HEIGHT);
    const path = geoPath(projection);
    // world-atlas topojson → GeoJSON FeatureCollection
    const topology = worldData as unknown as Topology;
    const fc = feature(topology, topology.objects.countries as GeometryCollection);
    return fc.features.map((f: Feature<Geometry>, i: number) => ({
      d: path(f as GeoPermissibleObjects) ?? '',
      key: i
    }));
  }, []);

  const pins = useMemo(() => projectPlaces(places, WIDTH, HEIGHT), [places]);

  return (
    <div className="w-full" data-testid="world-map">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" role="group"
        aria-label="Map of visited and wishlist places">
        <g>
          {countries.map((c: {d: string; key: number}) => (
            <path key={c.key} d={c.d} className="fill-surface stroke-text/15" strokeWidth={0.5} />
          ))}
        </g>
        <g>
          {pins.map((p, i) => {
            const label = pinLabel(p);
            const active = hover === i;
            return (
              <g
                key={`${p.name}-${i}`}
                tabIndex={0}
                role={onSelect ? 'button' : 'img'}
                aria-label={label}
                className={onSelect ? 'cursor-pointer outline-none' : 'outline-none'}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onClick={onSelect ? () => onSelect(p) : undefined}
                onKeyDown={onSelect ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(p); }
                } : undefined}
              >
                <title>{label}</title>
                {/* Focus/hover ring — reliable across browsers where SVG :focus
                    outlines are not, using the locked accent token. */}
                {active && (
                  <circle
                    cx={p.x} cy={p.y} r={8}
                    className="fill-transparent stroke-accent"
                    strokeWidth={1.5}
                  />
                )}
                <circle
                  cx={p.x} cy={p.y} r={5}
                  data-status={p.status}
                  className={p.status === 'visited'
                    ? 'fill-accent'
                    : 'fill-transparent stroke-accent'}
                  strokeWidth={p.status === 'wishlist' ? 1.5 : 0}
                  strokeDasharray={p.status === 'wishlist' ? '3 2' : undefined}
                />
                {active && (
                  <text x={p.x + 8} y={p.y + 4} className="fill-text text-[11px]">
                    {p.name}{p.year ? ` (${p.year})` : ''}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
