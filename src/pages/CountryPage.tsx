import { Link } from 'react-router-dom';
import { GENERIC_RESOURCE, type Block, type Country } from '../content/countries';
import { mix, safe } from '../lib/contrast';
import { useReach } from '../features/reach/useReach';
import { designs } from '../features/country-design';

const CREAM = '#F9F5ED';
const INK = '#3A5C42';

/** Optional text block from `country.blocks`. Same look as the Perspectives and Support sections. */
function BlockSection({ b, id, rule, Divider }: { b: Block; id: string; rule: string; Divider?: React.ComponentType }) {
  const p = 'mt-4 max-w-xl text-[1.05rem] leading-relaxed text-[color:var(--c-muted)]';
  return (
    <section aria-labelledby={id} lang={b.lang} className={rule}>
      {Divider && <Divider />}
      <h2 id={id} className="font-serif text-[1.4rem] font-semibold text-[color:var(--c-ink)]">{b.heading}</h2>
      {b.body?.map((t) => <p key={t} className={p}>{t}</p>)}
      {b.bullets && (
        <ul className={`${p} list-disc space-y-3 pl-5 marker:text-[var(--c-accent)]`}>
          {b.bullets.map((t) => {
            const i = t.indexOf(': ');
            return <li key={t}>{i > 0 ? <><strong className="font-semibold text-[color:var(--c-ink)]">{t.slice(0, i + 1)}</strong>{t.slice(i + 1)}</> : t}</li>;
          })}
        </ul>
      )}
      {b.note && (
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-[color:var(--c-muted)]">
          {b.note.text} <a href={b.note.link.href} className="text-link" rel="noopener noreferrer">{b.note.link.label}</a>
        </p>
      )}
      {b.links && (
        <div className="mt-8 flex flex-wrap gap-3">
          {b.links.map((l) => {
            const cls = l.ghost ? 'btn-ghost' : 'btn-primary';
            return l.href.startsWith('/') ? (
              <Link key={l.href} to={l.href} className={cls}>{l.label}</Link>
            ) : (
              <a key={l.href} href={l.href} className={cls} rel="noopener noreferrer">{l.label}</a>
            );
          })}
        </div>
      )}
    </section>
  );
}

/** One page per entry in src/content/countries.ts. Status comes from public/reach.json; nothing is invented. */
export default function CountryPage({ slug, country }: { slug: string; country: Country }) {
  const reach = useReach();
  const place = /^(Philippines|Netherlands|United )/.test(country.name) ? `the ${country.name}` : country.name;
  // Confirmed = a club, a director or a student organization there has agreed to take part (same rule as the About map).
  const status =
    reach === null || reach === 'error'
      ? null
      : reach.countries_confirmed.includes(country.name)
        ? `Students in ${place} have agreed to take part.`
        : reach.countries_talking.includes(country.name)
          ? `We are in conversation with students in ${place}.`
          : null;

  // Theme: each color is used only if it passes contrast, else the LMHA default. Text colors need 4.5:1, the accent rule 3:1.
  // A flag design in src/features/country-design/designs/<slug>.tsx takes over the hero, palette and dividers.
  const design = designs[slug];
  const t = country.theme ?? {};
  const paper = design ? safe(design.colors.paper, '#000000', 1, CREAM) : CREAM;
  const ink = safe(design?.colors.ink ?? t.primary, paper, 4.5, INK);
  const tint = design ? design.colors.band : mix(safe(t.secondary, CREAM, 1, CREAM), CREAM, 0.3).toLowerCase(); // pale band behind text
  const band = safe(ink, tint, 4.5, '') ? tint : paper; // keep the band only if ink stays readable on it
  const accent = safe(design?.colors.accent ?? t.accent, paper, 3, ink);
  const style = { '--c-ink': ink, '--c-band': band, '--c-accent': accent, '--c-paper': paper, '--c-muted': `color-mix(in srgb, ${ink} 80%, ${paper})` } as React.CSSProperties;
  const Divider = design?.Divider;
  const rule = Divider ? 'mt-16' : 'mt-16 border-t border-ink/20 pt-10';

  const shown = (country.resources ?? []).filter((r) => r.verified);
  const resources = shown.length ? shown : [GENERIC_RESOURCE];
  const partner = country.partner;
  const credit = partner?.credit; // no default line: it would only repeat the partner name
  const quote = country.quote?.consent && country.quote.text ? country.quote : null;
  const logo = t.logo && partner ? `/countries/${slug}/${t.logo.replace(/^\/+/, '')}` : null;

  const draftNote = country.status === 'draft' && (
    <p className="mb-6 max-w-xl rounded-xl bg-yellow-soft/60 px-4 py-2 text-sm text-ink-deep">Draft preview. Not public yet.</p>
  );

  return (
    <div style={{ ...style, background: design ? 'var(--c-paper)' : undefined }}>
    {design && (
      <>
        <design.Hero slug={slug} country={country} status={status} />
        {draftNote && <div className="mx-auto max-w-page px-4 pt-8 sm:px-8">{draftNote}</div>}
      </>
    )}
    <article className={`mx-auto max-w-page px-4 pb-16 sm:px-8 ${design ? 'pt-4' : 'pt-32 sm:pt-40'}`}>
      {!design && draftNote}
      {!design && (
      <header className="max-w-3xl" style={{ color: 'var(--c-ink)' }}>
        <p className="label flex flex-wrap items-center gap-3">
          <span>Student perspectives</span>
          {country.status === 'live' && (
            <span className="rounded-full px-3 py-1 text-[0.65rem]" style={{ boxShadow: 'inset 0 0 0 1px var(--c-ink)' }}>Live</span>
          )}
        </p>
        <h1 className="h-page mt-5">
          <span aria-hidden="true" className="mr-3">{country.flag}</span>
          {country.name}
        </h1>
        <div className="mt-4 h-1 w-20 rounded-full" style={{ background: 'var(--c-accent)' }} aria-hidden="true" />
        <p className="lede mt-6 max-w-xl">{country.intro}</p>
        {country.why && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed text-[color:var(--c-muted)]">{country.why}</p>}
        {status && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed text-[color:var(--c-muted)]">{status}</p>}
      </header>
      )}

      {partner && (
        <section aria-labelledby="partner-h" className="mt-12 rounded-2xl p-6 sm:p-8" style={{ background: 'var(--c-band)', color: 'var(--c-ink)' }}>
          <h2 id="partner-h" className="font-serif text-[1.4rem] font-semibold">{partner.heading ?? 'Our partner'}</h2>
          {logo && (
            <img src={logo} alt={`${partner.name} logo`} className="mt-4 max-h-16 w-auto" onError={(e) => (e.currentTarget.hidden = true)} />
          )}
          <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed">
            {partner.url ? (
              <a href={partner.url} className="text-link" rel="noopener noreferrer">{partner.name}</a>
            ) : (
              <strong>{partner.name}</strong>
            )}
            {country.director && <span>. Director: {country.director}</span>}
          </p>
          {credit && <p className="mt-2 max-w-xl text-[1.05rem] leading-relaxed">{credit}</p>}
        </section>
      )}

      {quote && (
        <figure className="mt-12 max-w-2xl border-l-4 pl-5" style={{ borderColor: 'var(--c-accent)', color: 'var(--c-ink)' }}>
          <blockquote className="font-serif text-[1.3rem] leading-snug">{quote.text}</blockquote>
          {quote.by && <figcaption className="mt-2 text-sm">{quote.by}</figcaption>}
        </figure>
      )}

      {country.blocks?.map((b, i) => !b.end && <BlockSection key={b.heading} b={b} id={`block-${i}-h`} rule={rule} Divider={Divider} />)}

      <section aria-labelledby="perspectives-h" className={rule}>
        {Divider && <Divider />}
        <h2 id="perspectives-h" className="font-serif text-[1.4rem] font-semibold text-[color:var(--c-ink)]">Perspectives from {place}</h2>
        <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed text-[color:var(--c-muted)]">
          No perspectives from {place} yet. Share yours.
        </p>
        {!design && <Link to="/write" className="btn-primary mt-8">Write a letter</Link>}
      </section>

      <section aria-labelledby="help-h" className={rule}>
        {Divider && <Divider />}
        <h2 id="help-h" className="font-serif text-[1.4rem] font-semibold text-[color:var(--c-ink)]">Support in {place}</h2>
        <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed text-[color:var(--c-muted)]">
          If you or someone you know needs help now, these are free to reach. In an emergency, call your local emergency number.
        </p>
        <ul className="mt-6 grid max-w-3xl gap-4 sm:grid-cols-2">
          {resources.map((r) => (
            <li key={r.name} className="rounded-2xl p-5" style={{ background: '#fff', boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--c-ink) 14%, transparent)' }}>
              <h3 className="font-serif text-lg font-semibold text-[color:var(--c-ink)]">{r.name}</h3>
              <p className="mt-1 text-[0.98rem] leading-relaxed text-[color:var(--c-muted)]">{r.what}</p>
              {r.phone && (
                <p className="mt-2 text-[1.05rem] font-semibold text-[color:var(--c-ink)]">
                  {r.tel ? <a href={`tel:${r.tel}`} className="text-link">{r.phone}</a> : r.phone}
                </p>
              )}
              {r.url && (
                <p className="mt-1 text-sm">
                  <a href={r.url} className="text-link" rel="noopener noreferrer">Website</a>
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      {country.blocks?.map((b, i) => b.end && <BlockSection key={b.heading} b={b} id={`block-${i}-h`} rule={rule} Divider={Divider} />)}

      <p className="mt-16">
        <Link to="/about" className="text-link">See where our clubs are</Link>
      </p>
    </article>
    </div>
  );
}
