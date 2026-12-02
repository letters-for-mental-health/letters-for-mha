import { useEffect, useState } from 'react';
import { geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import atlasUrl from 'us-atlas/states-albers-10m.json?url';
import { STATE_NAMES } from './data';

// Pre-projected atlas (975x610), so the path needs no projection.
const path = geoPath();
const NAME_TO_ABBR = Object.fromEntries(Object.entries(STATE_NAMES).map(([a, n]) => [n, a]));

export type Shapes = { states: { abbr: string; d: string }[]; borders: string; nation: string };

/** us-atlas states, pre-projected to 975x610. Shared with the reach map. */
export function useAtlas() {
  const [shapes, setShapes] = useState<Shapes | null>(null);
  useEffect(() => {
    let live = true;
    fetch(atlasUrl)
      .then((r) => r.json())
      .then((topo: Topology<{ states: GeometryCollection<{ name: string }>; nation: GeometryCollection }>) => {
        if (!live) return;
        const states = feature(topo, topo.objects.states).features.map((f) => ({
          abbr: NAME_TO_ABBR[f.properties.name] ?? f.properties.name,
          d: path(f) ?? '',
        }));
        setShapes({
          states,
          borders: path(mesh(topo, topo.objects.states, (a, b) => a !== b)) ?? '',
          nation: path(mesh(topo, topo.objects.nation)) ?? '',
        });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return shapes;
}
