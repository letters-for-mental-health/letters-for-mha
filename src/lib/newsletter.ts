import { supabase } from './supabase';
import { cleanClub } from './letters';

export type NewsletterInput = {
  email: string;
  firstName: string;
  club: string;
  consent: boolean;
  source: 'write' | 'home';
  /** Honeypot. Real people never see this field; bots fill it. */
  website?: string;
};

export type NewsletterResult = { ok: true } | { ok: false; error: string };

// Mirrors the check constraint on public.nlmha_newsletter_signups.
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/**
 * Stores an email for the LMHA newsletter. Never sends a letter id: sign-ups are not linked to letters.
 * A duplicate email counts as success (we don't reveal who is already on the list).
 */
export async function subscribeNewsletter(input: NewsletterInput): Promise<NewsletterResult> {
  if (input.website?.trim()) return { ok: true }; // honeypot: pretend it worked

  const email = input.email.trim();
  if (!EMAIL.test(email) || email.length > 254) return { ok: false, error: 'Please enter a valid email address.' };
  if (!input.consent) return { ok: false, error: 'Please tick the box so we know you want the emails.' };
  if (!supabase) return { ok: false, error: "Sign-up isn't available right now. Please try again later." };

  // No .select(): anon has no read access, and the insert defaults to returning=minimal.
  const { error } = await supabase.from('nlmha_newsletter_signups').insert({
    email,
    first_name: input.firstName.trim().slice(0, 100) || null,
    club: cleanClub(input.club) || null,
    source: input.source,
    consent: true,
  });

  if (!error || error.code === '23505') return { ok: true };
  // Table not created yet (42P01 Postgres, PGRST205 PostgREST schema cache) or anything else.
  return { ok: false, error: "Sign-up isn't available right now. Please try again later." };
}
