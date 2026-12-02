import { useEffect, useState } from 'react';
import { liveCampaigns, parseCampaigns, todayISO, type Campaign } from './campaigns';

/**
 * Live campaigns from public/campaigns.json (written by the outreach hub), newest first. Fetched at runtime like reach.json,
 * so a new file shows without a deploy. `undefined` while loading; `[]` when the file is missing, malformed or has no live
 * campaigns. Callers render nothing (banner) or an honest empty state (pages); there are no fallback numbers.
 */
export function useCampaigns(): Campaign[] | undefined {
  const [list, setList] = useState<Campaign[] | undefined>(undefined);
  useEffect(() => {
    let live = true;
    fetch('/campaigns.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => live && setList(liveCampaigns(parseCampaigns(j), todayISO())))
      .catch(() => live && setList([]));
    return () => {
      live = false;
    };
  }, []);
  return list;
}
