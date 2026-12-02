import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, Geometry } from 'geojson';
import worldUrl from 'world-atlas/countries-110m.json?url';
import { Pause, Play } from 'lucide-react';
import { useAtlas } from '../map/atlas';
import { STATE_NAMES } from '../map/data';
import { prefersReducedMotion } from '../../components/motion/smooth';
import { matchCountry, matchState } from './names';
import type { Reach } from './useReach';

type Tier = 'confirmed' | 'talking';

// ink, green-soft and paper-deep tokens: dark, light and neutral steps, each clearly apart in lightness.
const FILL = { confirmed: '#3A5C42', talking: '#9FD89C', none: '#EFE8D8' } as const;
const LINE = '#3A5C42';
const PAPER = '#FFFDF8';
const TIER_LABEL = { confirmed: 'Confirmed', talking: 'In conversation' } as const;

export function ReachMaps({ reach }: { reach: Reach }) {
  const updated = new Date(`${reach.updated}T12:00:00`);
  return (
    <div>
      {!Number.isNaN(updated.getTime()) && (
        <p className="caption -mt-4 mb-10 text-base text-ink-muted sm:-mt-6">
          Updated {updated.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      )}
      <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
        <figure className="m-0 lg:col-span-7">
          <p className="label text-ink">United States</p>
          <UsReach confirmed={reach.states_confirmed} talking={reach.states_talking} />
          <TierLists confirmed={reach.states_confirmed} talking={reach.states_talking} unit={['state', 'states']} />
        </figure>
        <figure className="m-0 lg:col-span-5">
          <p className="label text-ink">Around the world</p>
          <Globe confirmed={reach.countries_confirmed} talking={reach.countries_talking} />
          <TierLists confirmed={reach.countries_confirmed} talking={reach.countries_talking} unit={['country', 'countries']} narrow />
        </figure>
      </div>
    </div>
  );
}

/** Legend and the full list of names in one: readable on phones and by screen readers, so the maps can stay images. */
function TierLists({ confirmed, talking, unit, narrow = false }: { confirmed: string[]; talking: string[]; unit: [string, string]; narrow?: boolean }) {
  if (!confirmed.length && !talking.length) return null;
  return (
    <figcaption className={`mt-6 grid gap-6 border-t border-ink/15 pt-5 sm:grid-cols-2 ${narrow ? 'lg:grid-cols-1' : ''}`}>
      {(['confirmed', 'talking'] as const).map((t) => {
        const names = t === 'confirmed' ? confirmed : talking;
        if (!names.length) return null; // an empty tier gets no legend item or list
        return (
          <div key={t}>
            <p className="flex items-center gap-2 font-comfortaa text-xs font-semibold text-ink">
              <span aria-hidden="true" className="h-3 w-5 shrink-0 rounded-sm ring-1 ring-inset ring-ink/20" style={{ background: FILL[t] }} />
              {TIER_LABEL[t]}
              <span className="tabular-nums text-ink-muted">
                {names.length} {unit[names.length === 1 ? 0 : 1]}
              </span>
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-x-1 text-[0.95rem] leading-relaxed text-ink-muted">
              {[...names].sort((a, b) => a.localeCompare(b)).map((n, i, all) => (
                <li key={n}>{n}{i < all.length - 1 ? ',' : ''}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </figcaption>
  );
}

function tierMap(confirmed: string[], talking: string[], key: (n: string) => string) {
  const m = new Map<string, Tier>();
  for (const n of talking) m.set(key(n), 'talking');
  for (const n of confirmed) m.set(key(n), 'confirmed'); // confirmed wins if a place is in both
  return m;
}

function UsReach({ confirmed, talking }: { confirmed: string[]; talking: string[] }) {
  const shapes = useAtlas();
  const tiers = useMemo(() => tierMap(confirmed, talking, matchState), [confirmed, talking]);
  return (
    <svg
      viewBox="0 0 975 610"
      className={`-mx-4 mt-4 block h-auto w-[calc(100%+2rem)] sm:mx-0 sm:w-full ${shapes ? '' : 'animate-pulse motion-reduce:animate-none'}`}
      role="img"
      aria-label={`US map: ${confirmed.length} states with a club or director signed up, ${talking.length} more in conversation. Names are listed below the map.`}
    >
      {shapes?.states.map((s) => {
        const name = STATE_NAMES[s.abbr] ?? s.abbr;
        const t = tiers.get(name);
        return (
          <path key={s.abbr} d={s.d} fill={t ? FILL[t] : FILL.none}>
            {t && <title>{`${name}: ${TIER_LABEL[t].toLowerCase()}`}</title>}
          </path>
        );
      })}
      <path d={shapes?.borders} fill="none" stroke={PAPER} strokeWidth={1} vectorEffect="non-scaling-stroke" strokeLinejoin="round" pointerEvents="none" />
      <path d={shapes?.nation} fill="none" stroke={LINE} strokeWidth={1.1} vectorEffect="non-scaling-stroke" strokeLinejoin="round" pointerEvents="none" />
    </svg>
  );
}

const G = 500; // globe viewBox size
const R = 236; // globe radius in viewBox units
const START: [number, number] = [-60, -12]; // rotation that faces Africa, South Asia and East Asia first
const DEG_PER_MS = 0.006; // about 6 degrees a second

type World = { countries: Feature<Geometry, { name: string }>[]; borders: ReturnType<typeof mesh> };

function useWorld() {
  const [world, setWorld] = useState<World | null>(null);
  useEffect(() => {
    let live = true;
    fetch(worldUrl)
      .then((r) => r.json())
      .then((topo: Topology<{ countries: GeometryCollection<{ name: string }> }>) => {
        if (!live) return;
        setWorld({
          countries: feature(topo, topo.objects.countries).features,
          borders: mesh(topo, topo.objects.countries, (a, b) => a !== b),
        });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return world;
}

/**
 * Orthographic globe. Paths are drawn imperatively on each frame (a handful of merged paths, not one per
 * country), so rotation never re-renders React. Spins slowly while on screen, pauses on drag or with the
 * button, and stays still under prefers-reduced-motion (dragging still works).
 */
function Globe({ confirmed, talking }: { confirmed: string[]; talking: string[] }) {
  const world = useWorld();
  const svg = useRef<SVGSVGElement>(null);
  const rot = useRef<[number, number]>([...START]);
  const drag = useRef<{ x: number; y: number; r: [number, number] } | null>(null);
  const [reduced] = useState(prefersReducedMotion);
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const redraw = useRef(() => {});

  const layers = useMemo(() => {
    if (!world) return null;
    const names = new Set(world.countries.map((f) => f.properties.name));
    const tiers = new Map<string, Tier>();
    const markers: { name: string; at: [number, number]; tier: Tier }[] = [];
    const add = (list: string[], tier: Tier) => {
      for (const n of list) {
        const m = matchCountry(n, names);
        if (m && 'shape' in m) tiers.set(m.shape, tier);
        else if (m) markers.push({ name: n, at: m.marker, tier });
      }
    };
    add(talking, 'talking');
    add(confirmed, 'confirmed');
    const group = (t: Tier | undefined) => ({ type: 'FeatureCollection' as const, features: world.countries.filter((f) => tiers.get(f.properties.name) === t) });
    return { none: group(undefined), talking: group('talking'), confirmed: group('confirmed'), borders: world.borders, markers };
  }, [world, confirmed, talking]);

  useEffect(() => {
    const el = svg.current;
    if (!el || !layers) return;
    const projection = geoOrthographic().scale(R).translate([G / 2, G / 2]).clipAngle(90).precision(0.5);
    const path = geoPath(projection);
    const graticule = geoGraticule10();
    const q = (k: string) => el.querySelector<SVGElement>(`[data-l="${k}"]`)!;
    const parts = { grid: q('grid'), none: q('none'), talking: q('talking'), confirmed: q('confirmed'), borders: q('borders') };
    const dots = [...el.querySelectorAll<SVGCircleElement>('[data-m]')];

    const draw = () => {
      projection.rotate(rot.current);
      parts.grid.setAttribute('d', path(graticule) ?? '');
      parts.none.setAttribute('d', path(layers.none) ?? '');
      parts.talking.setAttribute('d', path(layers.talking) ?? '');
      parts.confirmed.setAttribute('d', path(layers.confirmed) ?? '');
      parts.borders.setAttribute('d', path(layers.borders) ?? '');
      const center: [number, number] = [-rot.current[0], -rot.current[1]];
      layers.markers.forEach((m, i) => {
        const [x, y] = projection(m.at) ?? [0, 0];
        const back = geoDistance(m.at, center) > Math.PI / 2;
        dots[i]?.setAttribute('transform', `translate(${x} ${y})`);
        dots[i]?.setAttribute('visibility', back ? 'hidden' : 'visible');
      });
    };
    draw();

    redraw.current = draw;
    if (reduced || paused || !onScreen) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (!drag.current) rot.current = [(rot.current[0] + (now - last) * DEG_PER_MS) % 360, rot.current[1]];
      last = now;
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [layers, reduced, paused, onScreen]);

  // Only spin while the globe is on screen.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onDown = (e: RPointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, r: [...rot.current] };
  };
  const onMove = (e: RPointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d) return;
    // Degrees per CSS pixel, so the point under the pointer roughly follows it at any rendered size.
    const k = 180 / Math.PI / ((e.currentTarget.getBoundingClientRect().width * R) / G);
    rot.current = [d.r[0] + (e.clientX - d.x) * k, Math.max(-60, Math.min(60, d.r[1] - (e.clientY - d.y) * k))];
    redraw.current();
  };
  const onUp = () => {
    drag.current = null;
  };

  return (
    <div className="relative mx-auto mt-4 max-w-[30rem]">
      <svg
        ref={svg}
        viewBox={`0 0 ${G} ${G}`}
        className={`block h-auto w-full cursor-grab touch-pan-y select-none active:cursor-grabbing ${layers ? '' : 'animate-pulse motion-reduce:animate-none'}`}
        role="img"
        aria-label={`Globe: ${confirmed.length} ${confirmed.length === 1 ? 'country' : 'countries'} with a club or director signed up, ${talking.length} more in conversation. Names are listed below the globe.`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <circle cx={G / 2} cy={G / 2} r={R} fill={PAPER} />
        <path data-l="grid" fill="none" stroke={LINE} strokeOpacity={0.09} strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
        <path data-l="none" fill={FILL.none} />
        <path data-l="talking" fill={FILL.talking} />
        <path data-l="confirmed" fill={FILL.confirmed} />
        <path data-l="borders" fill="none" stroke={PAPER} strokeWidth={0.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {layers?.markers.map((m) => (
          <g key={m.name} data-m visibility="hidden">
            <circle r={5.5} fill={FILL[m.tier]} stroke={LINE} strokeWidth={1.4} />
            <title>{`${m.name}: ${TIER_LABEL[m.tier].toLowerCase()}`}</title>
          </g>
        ))}
        <circle cx={G / 2} cy={G / 2} r={R} fill="none" stroke={LINE} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
      </svg>
      {!reduced && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="absolute bottom-0 right-0 grid h-11 w-11 place-items-center rounded-full bg-cream text-ink ring-1 ring-inset ring-ink/25 transition-colors hover:bg-ink hover:text-cream"
        >
          {paused ? <Play size={16} strokeWidth={2} aria-hidden="true" /> : <Pause size={16} strokeWidth={2} aria-hidden="true" />}
          <span className="sr-only">{paused ? 'Spin the globe' : 'Stop the globe spinning'}</span>
        </button>
      )}
      <p className="mt-2 text-center font-comfortaa text-xs text-ink-muted">Drag to turn the globe.</p>
    </div>
  );
}
