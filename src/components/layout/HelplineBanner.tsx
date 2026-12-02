import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/** Quiet strip above the footer on every page, pointing to /helplines. */
export function HelplineBanner() {
  return (
    <aside aria-label="Crisis support" className="border-t border-ink/15 bg-yellow-soft/60">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 sm:px-8">
        <p className="text-[0.98rem] text-ink">
          <strong className="font-semibold">Need to talk to someone now?</strong> There are crisis lines you can call or text in your country.
        </p>
        <Link
          to="/helplines"
          className="inline-flex min-h-[44px] items-center gap-1.5 font-comfortaa text-[0.85rem] font-semibold text-ink underline decoration-ink/40 decoration-2 underline-offset-[6px] hover:decoration-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Find a helpline <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
