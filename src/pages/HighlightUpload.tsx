import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FlyingCrane } from '../components/motion/FlyingCrane';
import { prepareImage } from '../lib/image';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;
// Same shape check as api/highlight-upload.ts, so obviously bad links never hit the API.
const TOKEN_RE = /^[A-Za-z0-9_-]{20,64}$/;
const NOT_FOUND = "We couldn't find this link. Check that you copied the whole thing from the email.";
const EXPIRED = 'This link has expired or a photo was already uploaded with it.';
const UNCHECKED = "We couldn't check this link right now. Try again in a few minutes.";

type Info = { club?: string; school?: string; week_of?: string };
type Status =
  | { s: 'checking' }
  | { s: 'invalid'; message: string }
  | { s: 'ready'; info: Info }
  | { s: 'uploading'; info: Info }
  | { s: 'done'; info: Info };

export default function HighlightUpload() {
  const { token = '' } = useParams();
  const wellFormed = TOKEN_RE.test(token);
  const [state, setStatus] = useState<Status>({ s: 'checking' });
  const status: Status = wellFormed ? state : { s: 'invalid', message: NOT_FOUND };
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!wellFormed) return;
    let live = true;
    fetch(`/api/highlight-upload?token=${encodeURIComponent(token)}`)
      .then(async (r) => {
        // A 200 that isn't JSON is the SPA fallback answering, not the API: don't treat it as a valid link.
        const body = await r.json().catch(() => null);
        if (!live) return;
        if (r.ok && body) setStatus({ s: 'ready', info: body });
        else if (r.status === 410) setStatus({ s: 'invalid', message: EXPIRED });
        else if (r.status === 404) setStatus({ s: 'invalid', message: NOT_FOUND });
        else setStatus({ s: 'invalid', message: UNCHECKED });
      })
      .catch(() => live && setStatus({ s: 'invalid', message: UNCHECKED }));
    return () => {
      live = false;
    };
  }, [token, wellFormed]);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const pick = (f: File | undefined) => {
    setError(null);
    if (!f) return;
    if (!TYPES.includes(f.type)) return setError('Use a JPEG, PNG or WebP photo.');
    if (f.size > MAX_BYTES) return setError('That photo is over 5 MB. Try a smaller one.');
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file || (status.s !== 'ready')) return;
    const info = status.info;
    setStatus({ s: 'uploading', info });
    setError(null);
    try {
      const body = await prepareImage(file);
      const r = await fetch('/api/highlight-upload', {
        method: 'POST',
        headers: { 'content-type': body.type || file.type, 'x-upload-token': token },
        body,
      });
      if (r.ok) return setStatus({ s: 'done', info });
      const { error: msg } = await r.json().catch(() => ({ error: '' }));
      if (r.status === 410) return setStatus({ s: 'invalid', message: EXPIRED });
      setError(msg || 'Upload failed. Try again.');
    } catch {
      setError('Upload failed. Check your connection and try again.');
    }
    setStatus({ s: 'ready', info });
  };

  const info = 'info' in status ? status.info : {};

  return (
    <div className="mx-auto grid max-w-page gap-12 px-4 pb-16 pt-32 sm:px-8 sm:pt-40 md:grid-cols-[1fr_1.1fr] md:items-start">
      <meta name="robots" content="noindex" />
      <div>
        <p className="label text-ink">Club of the week</p>
        <h1 className="h-section mt-5">
          {status.s === 'done' ? 'Thank you.' : status.s === 'invalid' && status.message !== UNCHECKED ? 'This link has expired or isn’t valid.' : info.club ? `Add a photo of ${info.club}` : 'Add a club photo'}
        </h1>
        {info.school && <p className="lede mt-4">{info.school}</p>}
        <p className="mt-6 max-w-md font-comfortaa text-sm leading-relaxed text-ink-muted">
          {status.s === 'done'
            ? 'The photo is saved and will show on the About page this week.'
            : status.s === 'invalid' && status.message !== UNCHECKED
            ? 'Each club-of-the-week email has its own upload link. It works once and expires after 14 days.'
            : 'One group photo is perfect. It goes on the About page for the week. This link works once.'}
        </p>
        {status.s === 'done' && (
          <Link to="/about" className="btn-primary mt-8">See the About page</Link>
        )}
      </div>

      {status.s === 'checking' && <p className="font-comfortaa text-sm text-ink-muted" role="status">Checking your link…</p>}

      {status.s === 'invalid' && (
        <p role="alert" className="rounded-md border border-ink/20 bg-cream/70 p-5 font-comfortaa text-sm leading-relaxed text-ink">
          {status.message}
        </p>
      )}

      {(status.s === 'ready' || status.s === 'uploading') && (
        <form onSubmit={submit} className="space-y-5">
          <label className="group relative grid aspect-[4/3] cursor-pointer place-items-center overflow-hidden bg-ink focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-ink">
            {preview ? (
              <img src={preview} alt="Selected photo preview" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <span className="relative grid justify-items-center gap-4 px-6 text-center">
                <FlyingCrane className="w-40 -rotate-6 sm:w-52" beat={0} />
                <span className="caption text-lg text-cream">Choose a photo</span>
                <span className="font-comfortaa text-xs text-cream/80">JPEG, PNG or WebP, up to 5 MB</span>
              </span>
            )}
            <input
              type="file"
              accept={TYPES.join(',')}
              className="sr-only"
              onChange={(e) => pick(e.target.files?.[0])}
              disabled={status.s === 'uploading'}
            />
          </label>
          {error && <p role="alert" className="font-comfortaa text-sm text-ink-deep">{error}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-primary disabled:opacity-50" disabled={!file || status.s === 'uploading'}>
              {status.s === 'uploading' ? 'Uploading…' : 'Upload photo'}
            </button>
            {preview && status.s === 'ready' && (
              <span className="font-comfortaa text-xs text-ink-muted">Tap the photo to pick a different one.</span>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
