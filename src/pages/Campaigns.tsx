import { Link } from 'react-router-dom';
import { useCampaigns } from '../lib/useCampaigns';

/** /campaigns: every live campaign from public/campaigns.json, newest first. */
export default function Campaigns() {
  const campaigns = useCampaigns();
  return (
    <article className="mx-auto max-w-page px-4 pb-16 pt-32 sm:px-8 sm:pt-40">
      <h1 className="h-page">Campaigns</h1>
      {campaigns === undefined ? (
        <div className="min-h-[40vh]" />
      ) : campaigns.length === 0 ? (
        <p className="lede mt-6 max-w-md">No campaigns are live right now.</p>
      ) : (
        <ul className="mt-12 border-t border-ink/20">
          {campaigns.map((c) => (
            <li key={c.number} className="border-b border-ink/15">
              <Link to={`/campaign/${c.number}`} className="group grid gap-1 py-6 sm:grid-cols-[10rem_1fr] sm:gap-8">
                <span className="label pt-1 text-ink-muted">Campaign #{c.number}</span>
                <span>
                  <span className="font-serif text-[1.4rem] font-semibold text-ink group-hover:underline">{c.title}</span>
                  {c.purpose && <span className="mt-1 block max-w-2xl text-ink-muted">{c.purpose}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
