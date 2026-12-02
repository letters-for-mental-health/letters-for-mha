import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCampaigns } from '../../lib/useCampaigns';

const key = (n: number) => `nlmha-campaign-banner-dismissed-${n}`;

function wasDismissed(n: number) {
  try {
    return sessionStorage.getItem(key(n)) === '1';
  } catch {
    return false;
  }
}

/** Strip under the fixed navbar for the newest live campaign. Renders nothing without campaigns.json or once dismissed this session. */
export function CampaignBanner() {
  const campaigns = useCampaigns();
  const [dismissed, setDismissed] = useState<number | null>(null);
  const c = campaigns?.[0];
  if (!c || dismissed === c.number || wasDismissed(c.number)) return null;

  const dismiss = () => {
    try {
      sessionStorage.setItem(key(c.number), '1');
    } catch {
      // Private mode or blocked storage: hide for this page view only.
    }
    setDismissed(c.number);
  };

  return (
    <section aria-label={`Campaign ${c.number} announcement`} className="mt-[72px] bg-ink text-cream">
      <div className="mx-auto flex max-w-page items-center gap-3 px-4 py-2.5 sm:px-8">
        <Link to={`/campaign/${c.number}`} className="flex-1 font-comfortaa text-[0.8rem] font-semibold underline-offset-4 hover:underline focus-visible:underline">
          Campaign #{c.number}: {c.banner_text || c.title}
        </Link>
        <button
          type="button"
          onClick={dismiss}
          aria-label={`Hide campaign ${c.number} banner`}
          className="-my-1 -mr-2.5 grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-ink-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
