import { createElement, Fragment } from 'react';
import type { PostHog } from 'posthog-js';
import { Analytics as VercelAnalytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import type { LetterField, Recipient } from './letters';

const key = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const host = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || 'https://us.i.posthog.com';

// Loaded lazily so posthog-js stays out of the main bundle.
let ph: PostHog | null = null;
let started = false;

/** Call once at startup. No-op without VITE_POSTHOG_KEY (local dev, previews). */
export function initAnalytics() {
  if (started || !key || typeof window === 'undefined') return;
  started = true;
  void import('posthog-js').then(({ default: posthog }) => {
    posthog.init(key, {
      api_host: host,
      person_profiles: 'identified_only',
      respect_dnt: true,
      autocapture: true,
      capture_pageview: false, // SPA: pageview() below fires on route change
      capture_pageleave: true, // carries scroll depth ($prev_pageview_max_scroll_percentage)
      enable_heatmaps: true,
      session_recording: {
        maskAllInputs: true, // covers the letter textarea, name and club fields
        // Anything rendered from a letter (previews, success echo) gets class "ph-mask"
        // or data-private and is masked in replays too.
        maskTextSelector: '[data-private]',
      },
    });
    ph = posthog;
    pageview(); // the route-change effect ran before the SDK loaded
  });
}

/** Fire on every route change (pathname + hash). */
export function pageview() {
  ph?.capture('$pageview');
}

// Event catalog. Never put letter text, names or club names in props.
type Events = {
  letter_started: { recipient?: Recipient };
  letter_submitted: { recipient: Recipient; ok: boolean; mode: 'typed' | 'upload' };
  form_started: Record<string, never>;
  first_keystroke: Record<string, never>;
  field_error: { field: LetterField }; // field name only, never content
  submit_ok: { mode: 'typed' | 'upload' };
  newsletter_signup: { source: 'write' | 'home' };
  club_signup_clicked: { location: string };
  nav_clicked: { target: string };
  map_state_hovered: { state: string }; // fire once per state per page view, not on every mousemove
  example_letter_opened: Record<string, never>;
  chose_question: { category: string; index: number; answer: number }; // category id and question position only, never the text
  chose_path: { path: 'self' | 'help' };
  generated_draft: { options: number; feelings: number; own: boolean }; // counts only
};

export function track<E extends keyof Events>(
  event: E,
  ...props: Events[E] extends Record<string, never> ? [] : [Events[E]]
) {
  ph?.capture(event, props[0]);
}

/** Mount once inside the app root. Vercel Analytics + Speed Insights (no-ops off Vercel). */
export function Analytics() {
  return createElement(Fragment, null, createElement(VercelAnalytics), createElement(SpeedInsights));
}
