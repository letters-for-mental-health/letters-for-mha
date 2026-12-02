import { WriteLetter } from '../sections/WriteLetter';

// Hidden live route for review (noindex, not linked). Names no partner: Bring Change to Mind has no written OK in lmha-ops site/docs/partner-oks.md yet.
// Every line below is a placeholder until BC2M sends its framing. Do not state BC2M's position until they do.
// Tagging: letters carry "Campaign: meta-settlement" as the first line of `content` (no schema change); proper tagging needs the pending campaign_number migration.
const campaign = {
  tag: 'meta-settlement',
  path: '/write-meta-settlement',
  heading: 'Write a letter: Meta settlement',
  // Draft wording only in preview builds; production shows neutral text.
  intro: __SHOW_DRAFTS__
    ? 'PLACEHOLDER: a letter for a partner campaign about the Meta settlement funds. Our team reads every letter first and takes names off before anything is shared. We cannot promise any outcome.'
    : 'Details for this campaign are coming soon. Our team reads every letter first and takes names off before anything is shared. We cannot promise any outcome.',
  recipientLabel: 'our team, for this campaign',
  todo: __SHOW_DRAFTS__ ? 'TODO: the campaign\'s exact ask, who the letters go to, and the timeline. Add the last day for letters only if it applies.' : undefined,
};

/** /write-meta-settlement: /write with a campaign tag. Same form, safeguarding and consent. */
export default function WriteMetaSettlement() {
  return <WriteLetter campaign={campaign} />;
}
