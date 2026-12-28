import { useState } from 'react';
import { X } from 'lucide-react';

// Wave 1 closed Nov 30, 2026. Count = letters received as of Dec 27: 506 rows in nlmha_letters (including mailed and scanned letters processed in batches) plus 3 Dear Future Me letters to society. Update by hand if it changes.
const WAVE_1_LETTERS = 509;
const KEY = 'nlmha-wave1-banner-dismissed';

function wasDismissed() {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** Strip under the fixed navbar announcing that Wave 1 closed and how many letters came in. Hidden for the rest of the session once dismissed. */
export function Wave1Banner() {
  const [hidden, setHidden] = useState(wasDismissed);
  if (hidden) return null;

  const dismiss = () => {
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      // Private mode or blocked storage: hide for this page view only.
    }
    setHidden(true);
  };

  return (
    <section aria-label="Wave 1 announcement" className="mt-[72px] bg-green-deep text-cream">
      <div className="mx-auto flex max-w-page items-center gap-3 px-4 py-2.5 sm:px-8">
        <p className="flex-1 font-comfortaa text-[0.8rem] font-semibold">
          Wave 1 is closed. We received {WAVE_1_LETTERS} letters from young people. Thank you to everyone who wrote.
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Hide Wave 1 banner"
          className="-my-1 -mr-2.5 grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-ink-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
