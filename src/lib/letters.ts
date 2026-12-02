import { supabase } from './supabase';
import { prepareImage } from './image';

// Must match the check constraint on public.nlmha_letters.recipient.
export const RECIPIENTS = ['society', 'school_board', 'legislators', 'community', 'other'] as const;
export type Recipient = (typeof RECIPIENTS)[number];

export const LIMITS = { name: 100, club: 100, contentMin: 50, contentMax: 5000 } as const;

/** Cleans a club name: strips control chars and angle brackets, collapses whitespace, caps at LIMITS.club. */
export function cleanClub(raw: string): string {
  return raw.replace(/[\p{Cc}<>]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, LIMITS.club).trim();
}

/**
 * Canonical club name for storage: a case-insensitive match on the known club list wins; otherwise all-lowercase words and
 * long all-caps words get title case; short acronyms (HOSA) and mixed case (McKinley) are left alone.
 * ponytail: unknown clubs typed as "lynbrook hosa" become "Lynbrook Hosa"; only the club list can fix acronyms.
 */
export function normalizeClub(raw: string, known: readonly string[] = []): string {
  const c = cleanClub(raw);
  const hit = known.find((k) => k.trim().toLowerCase() === c.toLowerCase());
  if (hit) return cleanClub(hit);
  return c.replace(/\S+/g, (w) => (w === w.toLowerCase() || (w === w.toUpperCase() && w.length > 5) ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w));
}

/** Stored when the writer leaves their name blank (author_name is required in the DB). */
export const ANONYMOUS = 'Anonymous';

// Must match api/letter-upload.ts and the nlmha-letter-uploads bucket.
export const UPLOAD = {
  maxBytes: 4 * 1024 * 1024,
  types: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'] as const,
  accept: 'image/jpeg,image/png,image/webp,application/pdf',
};

export type LetterInput = {
  authorName: string;
  clubName: string;
  recipient: string;
  content: string;
  /** Honeypot. Real people never see this field; bots fill it. */
  website?: string;
};

export type UploadInput = {
  authorName: string;
  clubName: string;
  recipient: string;
  file: File | null;
  /** Honeypot, same as LetterInput.website. */
  website?: string;
};

export type SubmitResult = { ok: true } | { ok: false; error: string };

export type LetterField = 'name' | 'club' | 'recipient' | 'content' | 'file';
export type LetterError = { field: LetterField; message: string };

const err = (field: LetterField, message: string): LetterError => ({ field, message });
const BUSY = "We're getting a lot of letters right now. Please try again in an hour.";

/** Name (optional), club and recipient: shared by typed and uploaded letters. */
function validateSender(input: { authorName: string; clubName: string; recipient: string }): LetterError | null {
  const club = input.clubName.trim();
  if (input.authorName.trim().length > LIMITS.name) return err('name', `Your name can be at most ${LIMITS.name} characters.`);
  if (!club) return err('club', 'Please add your club or school.');
  if (club.length > LIMITS.club) return err('club', `Club name can be at most ${LIMITS.club} characters.`);
  if (!(RECIPIENTS as readonly string[]).includes(input.recipient)) return err('recipient', 'Please pick who the letter is for.');
  return null;
}

/** First problem with the letter, and which field it's in, or null. Name is optional. */
export function validateLetter(input: LetterInput): LetterError | null {
  const content = input.content.trim();
  return (
    validateSender(input) ??
    (content.length < LIMITS.contentMin ? err('content', `Your letter needs at least ${LIMITS.contentMin} characters.`) : null) ??
    (content.length > LIMITS.contentMax ? err('content', `Your letter can be at most ${LIMITS.contentMax} characters.`) : null)
  );
}

/** First problem with an uploaded letter, or null. Images are shrunk before sending, so only PDFs are size-checked here; the server checks every file. */
export function validateUpload(input: UploadInput): LetterError | null {
  const sender = validateSender(input);
  if (sender) return sender;
  const f = input.file;
  if (!f) return err('file', 'Please choose a photo or PDF of your letter.');
  if (!(UPLOAD.types as readonly string[]).includes(f.type)) return err('file', 'Use a JPEG, PNG or WebP photo, or a PDF.');
  if (f.type === 'application/pdf' && f.size > UPLOAD.maxBytes) return err('file', 'That PDF is over 4 MB. Try a smaller file or a photo.');
  return null;
}

export async function submitLetter(input: LetterInput): Promise<SubmitResult> {
  // Honeypot filled: pretend it worked so the bot moves on.
  if (input.website?.trim()) return { ok: true };

  const invalid = validateLetter(input);
  if (invalid) return { ok: false, error: invalid.message };

  if (!supabase) {
    return { ok: false, error: "Letters can't be sent right now. Please try again later." };
  }

  // No .select() after insert: anon has no select policy, so asking for the
  // row back would fail even though the insert succeeded.
  const { error } = await supabase.from('nlmha_letters').insert({
    author_name: input.authorName.trim() || ANONYMOUS,
    club_name: normalizeClub(input.clubName),
    recipient: input.recipient,
    content: input.content.trim(),
  });

  if (error) {
    if (error.message.includes('rate_limit')) return { ok: false, error: BUSY };
    return { ok: false, error: 'Something went wrong sending your letter. Please try again.' };
  }
  return { ok: true };
}

/** Sends a photo or PDF of a letter to /api/letter-upload. Photos are shrunk and stripped of EXIF/GPS first. */
export async function uploadLetter(input: UploadInput): Promise<SubmitResult> {
  if (input.website?.trim()) return { ok: true };

  const invalid = validateUpload(input);
  if (invalid) return { ok: false, error: invalid.message };
  const file = input.file!;

  try {
    const body = file.type === 'application/pdf' ? file : await prepareImage(file);
    if (body.size > UPLOAD.maxBytes) return { ok: false, error: 'That file is over 4 MB. Try a smaller photo or PDF.' };

    const r = await fetch('/api/letter-upload', {
      method: 'POST',
      headers: {
        'content-type': body.type || file.type,
        'x-author': encodeURIComponent(input.authorName.trim()),
        'x-club': encodeURIComponent(normalizeClub(input.clubName)),
        'x-recipient': encodeURIComponent(input.recipient),
      },
      body,
    });
    // A 200 that isn't our JSON is the SPA fallback answering, not the API.
    const json = (await r.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (r.ok && json?.ok) return { ok: true };
    if (r.status === 413) return { ok: false, error: 'That file is over 4 MB. Try a smaller photo or PDF.' };
    if (r.status === 415) return { ok: false, error: 'Use a JPEG, PNG or WebP photo, or a PDF.' };
    if (r.status === 429) return { ok: false, error: BUSY };
    if (r.status === 400 && json?.error) return { ok: false, error: json.error };
    if (r.ok || r.status === 404 || r.status === 405) {
      return { ok: false, error: "Uploads aren't available right now. You can type your letter instead." };
    }
    return { ok: false, error: 'Something went wrong uploading your letter. Please try again.' };
  } catch {
    return { ok: false, error: 'Upload failed. Check your connection and try again.' };
  }
}
