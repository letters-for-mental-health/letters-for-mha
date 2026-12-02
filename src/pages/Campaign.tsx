import { Link, useParams } from 'react-router-dom';
import { useCampaigns } from '../lib/useCampaigns';
import { groupSupporters } from '../lib/campaigns';

const fmt = (n: number) => n.toLocaleString('en-US');

/** /campaign/:number. Data comes only from public/campaigns.json (docs/campaigns.md); missing counts are hidden, not guessed. */
export default function CampaignPage() {
  const { number } = useParams();
  const campaigns = useCampaigns();
  if (campaigns === undefined) return <div className="min-h-screen" />;

  const c = campaigns.find((x) => String(x.number) === number);
  if (!c) {
    return (
      <article className="mx-auto max-w-page px-4 pb-16 pt-32 sm:px-8 sm:pt-40">
        <meta name="robots" content="noindex" />
        <p className="label text-ink">Campaigns</p>
        <h1 className="h-page mt-5">No campaign with that number.</h1>
        <p className="lede mt-6 max-w-md">It may not have launched yet, or the link has a typo.</p>
        <Link to="/campaigns" className="btn-primary mt-10">See all campaigns</Link>
      </article>
    );
  }

  const groups = groupSupporters(c.supporters);
  const stats = [
    c.letters_written !== null && { label: c.letters_written === 1 ? 'letter written' : 'letters written', value: c.letters_written },
    c.supporter_count !== null && { label: c.supporter_count === 1 ? 'supporter' : 'supporters', value: c.supporter_count },
  ].filter((s): s is { label: string; value: number } => !!s);

  return (
    <article className="mx-auto max-w-page px-4 pb-16 pt-32 sm:px-8 sm:pt-40">
      <header className="max-w-3xl">
        <p className="label text-ink">Campaign #{c.number}</p>
        <h1 className="h-page mt-5">{c.title}</h1>
        {c.purpose && <p className="lede mt-6 max-w-xl whitespace-pre-line">{c.purpose}</p>}
        {c.cta_url ? (
          <a href={c.cta_url} rel="noopener noreferrer" className="btn-primary mt-10">Join this campaign</a>
        ) : (
          <Link to="/write" className="btn-primary mt-10">Write a letter</Link>
        )}
      </header>

      {stats.length > 0 && (
        <dl className="mt-16 grid max-w-xl grid-cols-2 gap-8 border-t border-ink/20 pt-8">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="label mt-2 text-ink-muted">{s.label}</dt>
              <dd className="display text-[clamp(2.5rem,6vw,4rem)] leading-none text-ink">{fmt(s.value)}</dd>
            </div>
          ))}
        </dl>
      )}

      <section aria-labelledby="supporters-h" className="mt-16 border-t border-ink/20 pt-8">
        <h2 id="supporters-h" className="font-serif text-[1.6rem] font-semibold text-ink">Supporters</h2>
        {groups.length === 0 ? (
          <p className="mt-4 text-[1.05rem] text-ink-muted">No supporters listed yet.</p>
        ) : (
          <div className="mt-6 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {groups.map((g) => (
              <section key={g.type} aria-labelledby={`sup-${g.type.replace(' ', '-')}`}>
                <h3 id={`sup-${g.type.replace(' ', '-')}`} className="label text-ink">
                  {g.label} ({g.people.length})
                </h3>
                <ul className="mt-3 divide-y divide-ink/15 border-t border-ink/15">
                  {g.people.map((p, i) => (
                    <li key={`${p.name}-${i}`} className="py-3">
                      <span className="font-serif text-[1.05rem] font-semibold text-ink">{p.name}</span>
                      {p.detail && <span className="block text-[0.95rem] text-ink-muted">{p.detail}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </section>

      <p className="mt-16">
        <Link to="/campaigns" className="text-link">All campaigns</Link>
      </p>
    </article>
  );
}
