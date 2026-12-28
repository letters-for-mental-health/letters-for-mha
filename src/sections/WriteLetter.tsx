import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import { home } from '../content/copy';
import { LIMITS, RECIPIENTS, UPLOAD, cleanClub, normalizeClub, submitLetter, uploadLetter, validateLetter, validateUpload, type LetterField, type Recipient } from '../lib/letters';
import { buildContent, focusProblem, initialGuided, questionFromParam, validateAnswers, type GuidedState } from '../lib/answers';
import { GuidedAnswers } from './GuidedAnswers';
import { SUPPORT, riskTerms } from '../lib/safeguarding';
import { track } from '../lib/analytics';
import { SITE_URL } from '../lib/site';
import { useAllianceStats } from '../lib/useAllianceStats';
import { useClubs } from '../features/map/data';
import { FlyingCrane } from '../components/motion/FlyingCrane';
import { gsap, prefersReducedMotion } from '../components/motion/smooth';

const copy = home.writeLetter;
const f = copy.form;

type Mode = 'typed' | 'upload';
type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'error'; message: string; field?: LetterField; index?: number } | { kind: 'sent' };

// Most letters go to Senator Lena Gonzalez's office (copy.writeLetter.intro), so legislators is preselected and listed first.
const DEFAULT_RECIPIENT: Recipient = 'legislators';
const RECIPIENT_ORDER = [DEFAULT_RECIPIENT, ...RECIPIENTS.filter((r) => r !== DEFAULT_RECIPIENT)];

const param = (key: string) => {
  try {
    return new URLSearchParams(window.location.search).get(key);
  } catch {
    return null;
  }
};
/** ?club=<name> from the URL, cleaned and capped. Read once; the page is a SPA so this is fine for a share link. */
const clubFromUrl = () => cleanClub(param('club') ?? '');

/** A campaign template (preview only). Letters keep the normal insert shape; the tag rides as the first line of `content` (no schema change). */
export type CampaignConfig = { tag: string; path: string; heading: string; intro: string; recipientLabel: string; todo?: string };

export function WriteLetter({ campaign }: { campaign?: CampaignConfig } = {}) {
  const [name, setName] = useState('');
  const [club, setClub] = useState(clubFromUrl);
  const [clubLocked, setClubLocked] = useState(() => clubFromUrl() !== '');
  const [recipient, setRecipient] = useState<Recipient>(campaign ? 'other' : DEFAULT_RECIPIENT);
  const clubsState = useClubs();
  const clubNames = useMemo(() => (clubsState.status === 'ready' && !clubsState.mock ? clubsState.clubs.map((c) => c.name) : []), [clubsState]);
  // Suggest only clubs with a map location: some sign-ups have not agreed to be listed by name yet. Totals and name matching still use every club.
  const suggestedClubs = useMemo(() => (clubsState.status === 'ready' && !clubsState.mock ? clubsState.clubs.filter((c) => c.lat !== null).map((c) => c.name) : []), [clubsState]);
  const interacted = useRef(false);
  // ?q=<category>-<n> (home quick-pick, QR links) preselects the question, so the answer box is the first thing they see.
  const [guided, setGuided] = useState<GuidedState>(() => initialGuided(questionFromParam(param('q'))));
  const [guidedKey, setGuidedKey] = useState(0); // bumping it clears the guided form's own state
  const body = buildContent(guided.path, guided.answers); // question, path and answers in the one text column
  const content = campaign && body ? `Campaign: ${campaign.tag}\n\n${body}` : body;
  const [website, setWebsite] = useState(''); // honeypot
  const [mode, setMode] = useState<Mode>('typed');
  const [file, setFile] = useState<File | null>(null);
  const [flagged, setFlagged] = useState(false); // only a boolean ever leaves riskTerms()
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const started = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();

  // Object URL for image previews; revoked whenever the file changes or the form unmounts.
  const preview = useMemo(() => (file?.type.startsWith('image/') ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const risky = mode === 'typed' && riskTerms(content).length > 0;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const upload = mode === 'upload';
    const clubName = normalizeClub(club, clubNames);
    const input = { authorName: name, clubName, recipient, content, website };
    const uploadInput = { authorName: name, clubName, recipient, file, website };
    // Top to bottom, as the page reads: the answers (question, four-sentence minimum) first, then club, name and the length check on the whole text.
    const base = upload ? validateUpload(uploadInput) : validateLetter(input);
    const answer = upload ? null : validateAnswers(guided.path, guided.answers, guided.drafted);
    const invalid: { field: LetterField; message: string; index?: number } | null = answer ? { field: 'content', message: answer.message, index: answer.index } : base;
    if (invalid) {
      track('field_error', { field: invalid.field });
      // Render aria-invalid/aria-describedby first, so focus lands on a field that already announces the error.
      flushSync(() => setStatus({ kind: 'error', ...invalid }));
      if (invalid.field === 'content' && !upload) focusProblem(guidedPrefix, { index: invalid.index ?? 0, message: invalid.message });
      else document.getElementById(fieldId(invalid.field))?.focus();
      return;
    }
    setStatus({ kind: 'sending' });
    const wasRisky = risky;
    const res = await (upload ? uploadLetter(uploadInput) : submitLetter(input));
    track('letter_submitted', { recipient, ok: res.ok, mode: upload ? 'upload' : 'typed' });
    if (res.ok) {
      setFlagged(wasRisky);
      track('submit_ok', { mode: upload ? 'upload' : 'typed' });
    }
    if (res.ok && formRef.current && !prefersReducedMotion()) {
      await gsap.to(formRef.current, { opacity: 0, y: -12, duration: 0.3, ease: 'power2.in' });
    }
    setStatus(res.ok ? { kind: 'sent' } : { kind: 'error', message: res.error });
  };

  const reset = () => {
    setGuided(initialGuided());
    setGuidedKey((k) => k + 1);
    setFile(null);
    setRecipient(campaign ? 'other' : DEFAULT_RECIPIENT);
    started.current = false;
    interacted.current = false;
    setStatus({ kind: 'idle' });
  };

  /** Every edit to an answer goes through here. Events carry no text. */
  const typing = () => {
    setStatus((s) => (s.kind === 'error' && s.field === 'content' ? { kind: 'idle' } : s)); // the answer error is stale once they edit
    if (!started.current) {
      started.current = true;
      track('first_keystroke');
      track('letter_started', { recipient });
    }
  };

  const guidedPrefix = `${id}-g`;
  const statusId = `${id}-status`;
  const fieldId = (fld: LetterField) => `${id}-${fld}`;
  // Hint always describes the field; the status line joins it while that field is the one in error.
  const a11y = (fld: LetterField) => {
    const bad = status.kind === 'error' && status.field === fld;
    return { 'aria-invalid': bad || undefined, 'aria-describedby': bad ? `${fieldId(fld)}-hint ${statusId}` : `${fieldId(fld)}-hint` };
  };

  const picked = guided.answers[0].question !== '';
  const switchMode = (m: Mode) => {
    setMode(m);
    setStatus({ kind: 'idle' });
  };
  const textLink = 'inline-flex min-h-[44px] items-center font-comfortaa text-[0.85rem] font-semibold text-ink underline decoration-green-deep/50 decoration-2 underline-offset-4 hover:decoration-ink';

  return (
    <section className="mx-auto w-full max-w-[40rem] px-4 pb-12 pt-6 sm:px-8 sm:pt-10">
      {campaign && <meta name="robots" content="noindex" />}
      <h1 className="display text-[clamp(2.2rem,8vw,3.25rem)] leading-[1]">{campaign?.heading ?? copy.heading}</h1>
      <p className="mt-4 text-[1.05rem] leading-relaxed text-ink">{campaign?.intro ?? copy.intro}</p>
      {campaign ? (
        campaign.todo && <p className="mt-3 border border-dashed border-ink/40 px-3 py-2 text-[0.9rem] text-ink-muted">{campaign.todo}</p>
      ) : (
        <p className="mt-3 text-[1.05rem] leading-relaxed text-ink">{copy.whatsNext}</p>
      )}
      {status.kind !== 'sent' && <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-muted">{copy.howTo}</p>}

      <div className="mt-8">
        {status.kind === 'sent' ? (
          <Sent onAgain={reset} flagged={flagged} club={normalizeClub(club, clubNames)} path={campaign?.path ?? '/write'} />
        ) : (
          <form
            ref={formRef}
            onSubmit={onSubmit}
            onFocusCapture={() => {
              if (!interacted.current) {
                interacted.current = true;
                track('form_started');
              }
            }}
            noValidate
            className="space-y-7"
            aria-describedby={`${id}-crisis`}
          >
            {mode === 'typed' ? (
              <div>
                <GuidedAnswers
                  key={guidedKey}
                  idPrefix={guidedPrefix}
                  recipient={recipient}
                  recipientLabel={campaign?.recipientLabel ?? f.recipientOptions[recipient]}
                  state={guided}
                  onChange={setGuided}
                  onEdit={typing}
                  error={status.kind === 'error' && status.field === 'content' ? { index: status.index ?? 0, message: status.message } : null}
                  statusId={statusId}
                />
                {risky && <SupportPanel text={f.supportNote} />}
              </div>
            ) : (
              <div>
                <label htmlFor={fieldId('file')} className="font-serif text-[1.02rem] font-semibold">{f.uploadLabel}</label>
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    setFile(e.dataTransfer.files[0] ?? null);
                  }}
                  className={`mt-2 border border-dashed p-5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-green-deep text-center transition-colors ${dragging ? 'border-ink bg-ink/5' : 'border-ink/30'}`}
                >
                  {/* capture is only a hint on phones; the picker still offers the library and files. */}
                  <input
                    id={fieldId('file')}
                    {...a11y('file')}
                    type="file"
                    accept={UPLOAD.accept}
                    capture="environment"
                    className="sr-only"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                  {file ? (
                    <div className="flex items-center gap-4 text-left">
                      {preview && <img src={preview} alt={f.uploadPreviewAlt} data-private className="ph-no-capture h-20 w-20 shrink-0 border border-ink/15 object-cover" />}
                      <p data-private className="ph-no-capture min-w-0 flex-1 break-words text-[0.92rem] text-ink">
                        {file.name}
                        <span className="block text-[0.82rem] text-ink-muted">{formatSize(file.size)}</span>
                      </p>
                      <button type="button" onClick={() => setFile(null)} className="btn-ghost shrink-0">{f.uploadRemove}</button>
                    </div>
                  ) : (
                    <p className="text-[0.92rem] text-ink-muted">
                      <label htmlFor={fieldId('file')} className="cursor-pointer font-comfortaa font-semibold text-ink underline decoration-green-deep/50 decoration-2 underline-offset-4">{f.uploadChoose}</label> {f.uploadDrop}
                    </p>
                  )}
                </div>
                <p id={`${fieldId('file')}-hint`} className="mt-1.5 text-[0.82rem] text-ink-muted">{f.uploadHint}</p>
              </div>
            )}

            {!campaign && <p className="-mt-3">
              <button type="button" onClick={() => switchMode(mode === 'typed' ? 'upload' : 'typed')} className={textLink}>
                {mode === 'typed' ? f.uploadInstead : f.typeInstead}
              </button>
            </p>}

            {(picked || mode === 'upload') && (
              <div className="grid gap-6 border-t border-ink/10 pt-6 sm:grid-cols-2">
                {!campaign && <fieldset className="min-w-0 sm:col-span-2">
                  <legend className="font-serif text-[1.02rem] font-semibold">{f.recipientLabel}</legend>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {RECIPIENT_ORDER.map((r, i) => (
                      <label key={r} className="cursor-pointer">
                        <input id={i === 0 ? fieldId('recipient') : undefined} {...a11y('recipient')} type="radio" name="recipient" value={r} checked={recipient === r} onChange={() => setRecipient(r)} className="peer sr-only" />
                        <span className="inline-flex min-h-[44px] items-center rounded-full border border-ink/25 px-3.5 py-1.5 font-comfortaa text-[0.75rem] font-semibold text-ink transition-colors duration-150 hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-cream peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                          {f.recipientOptions[r]}
                        </span>
                      </label>
                    ))}
                  </div>
                  <p id={`${fieldId('recipient')}-hint`} className="mt-1.5 text-[0.82rem] text-ink-muted">{f.recipientHint}</p>
                </fieldset>}
                <Field id={fieldId('club')} label={f.clubLabel} hint={f.clubHint}>
                  <input id={fieldId('club')} {...a11y('club')} className="field ph-no-capture" value={club} maxLength={LIMITS.club} autoComplete="organization" enterKeyHint="next" list={clubNames.length ? `${id}-clubs` : undefined} readOnly={clubLocked} onChange={(e) => setClub(e.target.value)} required />
                  {clubLocked && (
                    <p className="mt-1.5 text-[0.82rem] text-ink-muted">
                      {f.clubLocked}{' '}
                      <button type="button" onClick={() => setClubLocked(false)} className="inline-flex min-h-[44px] items-center font-comfortaa font-semibold text-ink underline decoration-green-deep/50 decoration-2 underline-offset-4">{f.clubUnlock}</button>
                    </p>
                  )}
                  {clubNames.length > 0 && (
                    <datalist id={`${id}-clubs`}>
                      {suggestedClubs.map((n) => <option key={n} value={n} />)}
                    </datalist>
                  )}
                </Field>
                <Field id={fieldId('name')} label={f.nameLabel} hint={f.nameHint}>
                  <input id={fieldId('name')} {...a11y('name')} className="field ph-no-capture" value={name} maxLength={LIMITS.name} autoComplete="name" enterKeyHint="done" onChange={(e) => setName(e.target.value)} />
                </Field>
              </div>
            )}

            {/* Honeypot: hidden from people and screen readers. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Website
                <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} name="website" />
              </label>
            </div>

            <div className="space-y-3">
              <p id={statusId} role="status" aria-live="polite" className="text-[0.92rem] font-semibold text-ink-deep empty:hidden">
                {status.kind === 'error' ? status.message : ''}
              </p>
              <button type="submit" disabled={status.kind === 'sending'} className="btn-primary w-full !py-3.5 !text-[1rem] disabled:opacity-60 sm:w-auto">
                {status.kind === 'sending' ? f.submitting : f.submit}
              </button>
              <p className="text-[0.85rem] leading-relaxed text-ink-muted">
                {f.privacyLine}{' '}
                <Link to="/privacy" className="underline decoration-ink/25 underline-offset-4 hover:text-ink">{home.privacy.pageLink}</Link>
                {' · '}
                <Link to="/safety" className="underline decoration-ink/25 underline-offset-4 hover:text-ink">{home.privacy.safetyLink}</Link>
                {' · '}
                <Link to="/guide" className="underline decoration-ink/25 underline-offset-4 hover:text-ink">{f.guideLink}</Link>
              </p>
            </div>
          </form>
        )}
      </div>

      <p id={`${id}-crisis`} className="mt-10 border-t border-ink/15 pt-5 text-[0.88rem] leading-relaxed text-ink-muted">
        {home.privacy.crisis} <Link to="/helplines" className="text-link">Helplines by country</Link>
      </p>
    </section>
  );
}

function Field({ id, label, hint, children }: { id: string; label: string; hint: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-serif text-[1.02rem] font-semibold">{label}</label>
        <span className="label !text-[0.6rem] !tracking-[0.16em] text-ink-muted">{f.anonymizedTag}</span>
      </div>
      <div className="mt-2">{children}</div>
      <p id={`${id}-hint`} className="mt-1.5 text-[0.82rem] text-ink-muted">{hint}</p>
    </div>
  );
}

function formatSize(n: number) {
  return n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function SupportLinks() {
  return (
    <ul className="mt-2 space-y-1">
      {SUPPORT.map((s) => (
        <li key={s.href} className="text-[0.9rem]">
          <a href={s.href} className="font-semibold text-ink underline decoration-green-deep/50 decoration-2 underline-offset-4 hover:decoration-ink">{s.label}</a>
          <span className="text-ink-muted"> · {s.detail}</span>
        </li>
      ))}
      <li className="text-[0.9rem]"><Link to="/helplines" className="text-link">See helplines by country</Link></li>
    </ul>
  );
}

/** Calm and non-blocking: a note, not an alert. Never blocks submit. */
function SupportPanel({ text }: { text: string }) {
  return (
    <div role="note" className="mt-3 border border-ink/15 bg-ink/[0.04] px-4 py-3 text-[0.9rem] leading-relaxed text-ink-muted">
      <p>{text}</p>
      <SupportLinks />
    </div>
  );
}

function Sent({ onAgain, flagged, club, path }: { onAgain: () => void; flagged: boolean; club: string; path: string }) {
  const stats = useAllianceStats();
  // TODO: no public letters-sent counter exists yet (nlmha_stats_public has students and clubs only). Add one in a migration, then show it here.
  const [copied, setCopied] = useState(false);
  const url = `${SITE_URL}${path}${club ? `?club=${encodeURIComponent(club)}` : ''}`;
  const f = home.writeLetter.form;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt(f.copyButton, url);
    }
  };
  const share = async () => {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: 'Write a letter', text: f.shareText, url });
    } catch {
      /* dismissed by the user */
    }
  };
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(root.current, { opacity: 0, duration: 0.4 });
      if (!prefersReducedMotion()) gsap.from('[data-crane]', { x: -80, y: 40, opacity: 0, rotate: 8, duration: 1.6, ease: 'power4.out' });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <div ref={root} className="flex min-h-[28rem] flex-col items-center justify-center text-center">
      <div data-crane className="w-40">
        <FlyingCrane variant="ink" beat={0.8} className="w-full" />
      </div>
      <p role="status" className="display mt-8 max-w-sm text-[1.7rem] leading-tight">{home.writeLetter.form.success}</p>
      {flagged && (
        <div role="note" className="mt-6 max-w-sm text-left text-[0.9rem] leading-relaxed text-ink-muted">
          <p>{home.writeLetter.form.supportSent}</p>
          <SupportLinks />
        </div>
      )}
      <div className="mt-8 max-w-sm">
        <p className="font-serif text-[1.02rem] font-semibold">{f.shareHeading}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-3">
          {typeof navigator !== 'undefined' && 'share' in navigator && <button type="button" onClick={share} className="btn-ghost">{f.shareButton}</button>}
          <button type="button" onClick={copy} className="btn-ghost">{copied ? f.copied : f.copyButton}</button>
        </div>
        <p role="status" className="sr-only">{copied ? f.copied : ''}</p>
        {typeof stats?.clubs === 'number' && stats.clubs > 0 && <p className="mt-4 text-[0.88rem] text-ink-muted">{f.clubsLine(stats.clubs)}</p>}
      </div>
      <button type="button" onClick={onAgain} className="btn-ghost mt-8">
        {home.writeLetter.form.writeAnother}
      </button>
    </div>
  );
}
