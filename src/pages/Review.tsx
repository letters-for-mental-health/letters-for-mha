import { useCallback, useEffect, useState, type FormEvent } from 'react';

// Private reviewer page (not linked anywhere, noindex). Server: api/review.ts.
// Letter text is shown only here; data-private keeps it out of PostHog replays.
type Letter = {
  id: string
  createdAt: string
  club: string
  state: string | null
  recipient: string
  autoFlagged: boolean
  riskTerms: string[]
  content: string | null
  fileUrl: string | null
  fileIsPdf: boolean
}
type PickLetter = { id: string; createdAt: string; club: string; state: string | null; recipient: string; content: string; picked: boolean }
type Counts = { totalSubmitted: number; unreviewed: number; reviewedToday: number; flagged: number }

const WINDOW_MS = 24 * 3_600_000
const RECIPIENT: Record<string, string> = {
  society: 'Society', school_board: 'School board', legislators: 'Legislators', community: 'Community', other: 'Other',
}

const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString() }
const hm = (ms: number) => `${Math.floor(ms / 3_600_000)}h ${String(Math.floor((ms % 3_600_000) / 60_000)).padStart(2, '0')}m`

async function call(init?: RequestInit) {
  const res = await fetch(init ? '/api/review' : `/api/review?since=${encodeURIComponent(startOfToday())}`, {
    ...init,
    headers: init ? { 'content-type': 'application/json' } : undefined,
    credentials: 'same-origin',
  })
  return { status: res.status, data: await res.json().catch(() => ({})) }
}

function Timer({ since, now }: { since: string; now: number }) {
  const left = WINDOW_MS - (now - Date.parse(since))
  const tone = left < 0 ? 'bg-red-100 text-red-900' : left < 4 * 3_600_000 ? 'bg-yellow-soft text-ink-deep' : 'bg-green-soft/50 text-ink-deep'
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>
      {left < 0 ? `overdue ${hm(-left)}` : `${hm(left)} left`}
    </span>
  )
}

function LetterBody({ l }: { l: Letter }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="space-y-2">
      {l.autoFlagged && (
        <p className="rounded-lg bg-red-100 px-2 py-1 text-xs font-semibold text-red-900">
          Auto-flagged{l.riskTerms.length ? `: ${l.riskTerms.join(', ')}` : ''}. Often just advocacy, read carefully.
        </p>
      )}
      {l.content && (
        <>
          <p data-private className={`whitespace-pre-wrap break-words leading-relaxed ${open ? '' : 'line-clamp-4'}`}>{l.content}</p>
          {l.content.length > 280 && (
            <button onClick={() => setOpen(!open)} className="text-xs font-semibold underline">{open ? 'Show less' : 'Show all'}</button>
          )}
        </>
      )}
      {l.fileUrl && !l.fileIsPdf && (
        <a href={l.fileUrl} target="_blank" rel="noopener noreferrer">
          <img data-private src={l.fileUrl} alt="Photo of the letter (opens full size)" className={`rounded-lg border border-line ${open ? 'w-full' : 'max-h-40'}`} />
        </a>
      )}
      {l.fileUrl && l.fileIsPdf && (
        <a href={l.fileUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline">Open the PDF letter</a>
      )}
      {!l.content && !l.fileUrl && <p className="text-ink-muted">File could not load. Reload the page.</p>}
    </div>
  )
}

export default function Review() {
  const [phase, setPhase] = useState<'loading' | 'locked' | 'ready'>('loading')
  const [counts, setCounts] = useState<Counts | null>(null)
  const [letters, setLetters] = useState<Letter[]>([])
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [pass, setPass] = useState('')
  const [flagging, setFlagging] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [now, setNow] = useState(() => Date.now())
  const [tab, setTab] = useState<'queue' | 'picks'>('queue')
  const [picks, setPicks] = useState<PickLetter[]>([])
  const [pickFilter, setPickFilter] = useState<'all' | 'picked'>('all')
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(t) }, [])

  useEffect(() => {
    document.title = 'Review'
    const m = document.createElement('meta')
    m.name = 'robots'
    m.content = 'noindex, nofollow'
    document.head.appendChild(m)
    return () => m.remove()
  }, [])

  const load = useCallback(async () => {
    try {
      const { status, data } = await call()
      if (status === 401) return setPhase('locked')
      if (status !== 200) { setMsg('Could not load letters. Try again in a moment.'); return setPhase('ready') }
      setCounts(data.counts)
      setLetters(data.letters)
      setPhase('ready')
    } catch {
      setMsg('No connection. Try again in a moment.')
      setPhase('ready')
    }
  }, [])
  useEffect(() => { void load() }, [load])

  const loadPicks = useCallback(async () => {
    try {
      const res = await fetch('/api/review?view=picks', { credentials: 'same-origin' })
      if (res.status === 401) return setPhase('locked')
      if (res.status !== 200) return setMsg('Could not load the cleared letters. Try again in a moment.')
      setPicks((await res.json()).letters)
    } catch {
      setMsg('No connection. Try again in a moment.')
    }
  }, [])
  useEffect(() => { if (phase === 'ready' && tab === 'picks') void loadPicks() }, [phase, tab, loadPicks])

  async function togglePick(l: PickLetter) {
    if (busy) return
    setBusy(true); setMsg('')
    const { status, data } = await call({ method: 'POST', body: JSON.stringify({ action: l.picked ? 'unpick' : 'pick', id: l.id }) })
    setBusy(false)
    if (status === 401) return setPhase('locked')
    if (status !== 200) return setMsg(data.error ?? 'Could not save. Try again.')
    setPicks((all) => all.map((x) => (x.id === l.id ? { ...x, picked: !x.picked } : x)))
  }

  async function login(e: FormEvent) {
    e.preventDefault()
    setBusy(true); setMsg('')
    const { status, data } = await call({ method: 'POST', body: JSON.stringify({ action: 'login', passcode: pass }) })
    setBusy(false)
    if (status === 200) { setPass(''); setPhase('loading'); return load() }
    setMsg(status === 429 || data.retryAfter ? `Too many tries. Wait ${data.retryAfter} seconds.` : 'That passcode did not work.')
  }

  async function decide(id: string, action: 'ok' | 'flag' | 'esme') {
    if (busy) return
    setBusy(true); setMsg('')
    const { status, data } = await call({ method: 'POST', body: JSON.stringify({ action, id, note: action === 'flag' ? note : '' }) })
    setBusy(false)
    if (status === 401) return setPhase('locked')
    if (status !== 200 && status !== 409) return setMsg(data.error ?? 'Could not save. Try again.')
    setFlagging(null); setNote('')
    setMsg(action === 'flag' && status === 200
      ? 'Flagged. This does not text anyone: if someone may be in danger, tell Nik right now.'
      : '')
    await load()
  }

  const card = 'rounded-2xl border border-line bg-paper p-5 sm:p-7'

  return (
    <main className="min-h-screen bg-cream px-4 py-8 text-ink sm:px-8">
      <div className="mx-auto max-w-6xl space-y-5">
        <h1 className="font-serif text-3xl font-semibold text-ink-deep">Letter review</h1>

        {phase === 'ready' && (
          <div role="tablist" className="flex gap-2">
            {([['queue', 'Review queue'], ['picks', 'Pick letters for Esme']] as const).map(([k, label]) => (
              <button
                key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setMsg('') }}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? 'bg-green-deep text-white' : 'border border-line bg-paper text-ink-deep'}`}
              >{label}</button>
            ))}
          </div>
        )}

        {phase === 'loading' && <p className="text-ink-muted">Loading…</p>}

        {phase === 'locked' && (
          <form onSubmit={login} className={`${card} space-y-4`}>
            <label htmlFor="passcode" className="block font-semibold">Passcode</label>
            <input
              id="passcode" type="password" autoComplete="off" value={pass} onChange={(e) => setPass(e.target.value)}
              className="w-full rounded-xl border border-line bg-white px-4 py-3 text-lg" autoFocus
            />
            <button disabled={busy || !pass} className="w-full rounded-xl bg-green-deep px-4 py-3 text-lg font-semibold text-white disabled:opacity-50">
              Open
            </button>
            {msg && <p role="alert" className="text-red-800">{msg}</p>}
          </form>
        )}

        {phase === 'ready' && tab === 'queue' && (
          <>
            {counts && (
              <dl className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                {([['Total submitted', counts.totalSubmitted], ['Unreviewed', counts.unreviewed], ['Reviewed today', counts.reviewedToday], ['Flagged', counts.flagged]] as const).map(([k, v]) => (
                  <div key={k} className={`${card} !p-3`}>
                    <dd className="font-serif text-3xl font-semibold text-ink-deep">{v}</dd>
                    <dt className="text-xs text-ink-muted sm:text-sm">{k}</dt>
                  </div>
                ))}
              </dl>
            )}

            <p className="rounded-2xl bg-peach/60 p-4 text-sm leading-relaxed text-ink-deep">
              If someone may be in danger: tell Nik immediately, then Flag the letter. In the US, the 988 Suicide &amp; Crisis Lifeline
              (call or text 988) is the number to share; call 911 for immediate danger.
            </p>

            {msg && <p role="status" className="rounded-xl bg-yellow-soft p-3 font-semibold text-ink-deep">{msg}</p>}

            {!letters.length && !msg.includes('Could not') && !msg.includes('connection') && (
              <p className={`${card} text-center text-lg`}>All caught up. No letters are waiting.</p>
            )}

            {letters.length > 0 && (
              <>
                {counts && counts.unreviewed > letters.length && (
                  <p className="text-sm text-ink-muted">Showing the oldest {letters.length} of {counts.unreviewed}. Finish these and the rest load.</p>
                )}
                <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="border-b border-line bg-cream/60 text-xs uppercase tracking-wide text-ink-muted">
                      <tr>
                        <th scope="col" className="px-3 py-3">24h clock</th>
                        <th scope="col" className="px-3 py-3">Sent</th>
                        <th scope="col" className="px-3 py-3">Club</th>
                        <th scope="col" className="px-3 py-3">To</th>
                        <th scope="col" className="w-1/2 px-3 py-3">Letter</th>
                        <th scope="col" className="px-3 py-3"><span className="sr-only">Decision</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line align-top">
                      {letters.map((l) => (
                        <tr key={l.id} className={l.autoFlagged ? 'bg-red-50/60' : undefined}>
                          <td className="px-3 py-3"><Timer since={l.createdAt} now={now} /></td>
                          <td className="whitespace-nowrap px-3 py-3 text-ink-muted">
                            {new Date(l.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                          </td>
                          <td className="px-3 py-3">{l.club}{l.state ? `, ${l.state}` : ''}</td>
                          <td className="px-3 py-3">{RECIPIENT[l.recipient] ?? l.recipient}</td>
                          <td className="px-3 py-3"><LetterBody l={l} /></td>
                          <td className="px-3 py-3">
                            {flagging === l.id ? (
                              <div className="w-48 space-y-2">
                                <label htmlFor={`note-${l.id}`} className="block text-xs font-semibold">Note (optional, no names)</label>
                                <textarea
                                  id={`note-${l.id}`} value={note} maxLength={300} rows={3} onChange={(e) => setNote(e.target.value)}
                                  className="w-full rounded-lg border border-line bg-white p-2"
                                />
                                <div className="flex gap-2">
                                  <button disabled={busy} onClick={() => { setFlagging(null); setNote('') }} className="flex-1 rounded-lg border border-line bg-white py-2 font-semibold">Cancel</button>
                                  <button disabled={busy} onClick={() => decide(l.id, 'flag')} className="flex-1 rounded-lg bg-red-700 py-2 font-semibold text-white disabled:opacity-50">Flag</button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex gap-2">
                                <button disabled={busy} onClick={() => decide(l.id, 'ok')} className="rounded-lg bg-green-deep px-4 py-2 font-semibold text-white disabled:opacity-50">OK</button>
                                <button disabled={busy} onClick={() => decide(l.id, 'esme')} className="rounded-lg border border-green-deep bg-green-soft px-4 py-2 font-semibold text-ink-deep disabled:opacity-50">★ Esme</button>
                                <button disabled={busy} onClick={() => { setFlagging(l.id); setNote('') }} className="rounded-lg bg-peach px-4 py-2 font-semibold text-ink-deep disabled:opacity-50">Flag</button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
        {phase === 'ready' && tab === 'picks' && (
          <>
            <p className="rounded-2xl bg-peach/60 p-4 text-sm leading-relaxed text-ink-deep">
              Only letters a person has already cleared appear here. Tick the ones to send to Esme. Ticks are saved right away.
              Letters still get read for names and details before anything is sent.
            </p>
            {msg && <p role="status" className="rounded-xl bg-yellow-soft p-3 font-semibold text-ink-deep">{msg}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-serif text-xl font-semibold text-ink-deep">{picks.filter((x) => x.picked).length} picked of {picks.length} cleared</span>
              <button onClick={() => setPickFilter(pickFilter === 'all' ? 'picked' : 'all')} className="rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold">
                {pickFilter === 'all' ? 'Show picked only' : 'Show all cleared'}
              </button>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-line bg-cream/60 text-xs uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th scope="col" className="px-3 py-3">Send</th>
                    <th scope="col" className="px-3 py-3">Sent</th>
                    <th scope="col" className="px-3 py-3">Club</th>
                    <th scope="col" className="px-3 py-3">To</th>
                    <th scope="col" className="w-1/2 px-3 py-3">Letter</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line align-top">
                  {picks.filter((x) => pickFilter === 'all' || x.picked).map((l) => (
                    <tr key={l.id} className={l.picked ? 'bg-green-soft/30' : undefined}>
                      <td className="px-3 py-3">
                        <input
                          type="checkbox" checked={l.picked} disabled={busy} onChange={() => togglePick(l)}
                          aria-label="Send this letter to Esme" className="h-6 w-6 accent-green-deep"
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-ink-muted">
                        {new Date(l.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                      </td>
                      <td className="px-3 py-3">{l.club}{l.state ? `, ${l.state}` : ''}</td>
                      <td className="px-3 py-3">{RECIPIENT[l.recipient] ?? l.recipient}</td>
                      <td className="px-3 py-3"><LetterBody l={{ ...l, autoFlagged: false, riskTerms: [], fileUrl: null, fileIsPdf: false }} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
