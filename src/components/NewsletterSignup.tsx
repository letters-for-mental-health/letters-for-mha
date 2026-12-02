import { useId, useState } from 'react';
import { subscribeNewsletter } from '../lib/newsletter';
import { track } from '../lib/analytics';

type Props = { source: 'write' | 'home'; club?: string; heading?: string; compact?: boolean };

const newsletterCopy = {
  heading: 'Stay in the loop',
  consent: 'Email me about the next LMHA campaign (about once a month). I can unsubscribe anytime.',
  under13: 'If you are under 13, ask a parent or guardian first.',
  button: 'Sign me up',
  sending: 'Signing up...',
  success: "You're on the list. We'll email you about the next campaign.",
};

/** Newsletter sign-up. Used on the /write thank-you screen and in the site footer. Not linked to any letter. */
export function NewsletterSignup({ source, club = '', heading = newsletterCopy.heading, compact = false }: Props) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [clubName, setClubName] = useState(club);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [state, setState] = useState<{ kind: 'idle' | 'sending' | 'done' } | { kind: 'error'; message: string }>({ kind: 'idle' });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ kind: 'sending' });
    const res = await subscribeNewsletter({ email, firstName, club: clubName, consent, source, website });
    if (res.ok) track('newsletter_signup', { source });
    setState(res.ok ? { kind: 'done' } : { kind: 'error', message: res.error });
  };

  if (state.kind === 'done') {
    return <p role="status" className="font-serif text-[1.02rem] font-semibold">{newsletterCopy.success}</p>;
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-left" noValidate>
      <p className="font-serif text-[1.02rem] font-semibold">{heading}</p>
      <div>
        <label htmlFor={`${id}-email`} className="sr-only">Email</label>
        <input id={`${id}-email`} type="email" required autoComplete="email" inputMode="email" placeholder="Email" maxLength={254} className="field ph-no-capture" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {!compact && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-first`} className="sr-only">First name (optional)</label>
            <input id={`${id}-first`} autoComplete="given-name" placeholder="First name (optional)" maxLength={100} className="field ph-no-capture" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </div>
          <div>
            <label htmlFor={`${id}-club`} className="sr-only">School or club (optional)</label>
            <input id={`${id}-club`} placeholder="School or club (optional)" maxLength={100} className="field ph-no-capture" value={clubName} onChange={(e) => setClubName(e.target.value)} />
          </div>
        </div>
      )}
      <label className="flex min-h-[44px] items-start gap-3 text-[0.9rem] leading-snug text-ink">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-ink" />
        <span>{newsletterCopy.consent}</span>
      </label>
      <p className="text-[0.82rem] text-ink-muted">{newsletterCopy.under13}</p>
      {/* Honeypot: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} name="website" />
        </label>
      </div>
      <p role="status" aria-live="polite" className="text-[0.92rem] font-semibold text-ink-deep empty:hidden">{state.kind === 'error' ? state.message : ''}</p>
      <button type="submit" disabled={state.kind === 'sending'} className="btn-ghost disabled:opacity-60">
        {state.kind === 'sending' ? newsletterCopy.sending : newsletterCopy.button}
      </button>
    </form>
  );
}
