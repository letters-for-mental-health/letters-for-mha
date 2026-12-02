import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import logo from '../../assets/brand/dfm_logo_main.png';
import { CLUB_SIGNUP_FORM_URL, DFM_INSTAGRAM_URL, DFM_URL } from '../../content/links';
import { Crane } from '../motion/Crane';
import { home } from '../../content/copy';
import { NewsletterSignup } from '../NewsletterSignup';

const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="mx-auto mt-16 w-full max-w-page px-4 sm:px-8">
      <div className="grid gap-12 border-t border-ink/20 py-14 md:grid-cols-12">
        <div className="md:col-span-6">
          <div className="flex items-center gap-3">
            <img src={logo} alt="" width={44} height={42} className="h-11 w-11" />
            <div>
              <p className="display text-[1.35rem] leading-tight">LMHA</p>
              <p className="mt-1 font-comfortaa text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">A DFM initiative</p>
            </div>
          </div>
          <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-ink-muted">
            A{' '}
            <a href={DFM_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-green-deep">
              Dear Future Me
            </a>{' '}
            initiative, started by Nikhilesh Suravarjjala and Tanvi Bharadwaj.
          </p>
          {/* Preview-only until Tanvi signs off the newsletter and Nik confirms nlmha_newsletter_signups is live. */}
          {__SHOW_DRAFTS__ && (
            <div className="mt-8 max-w-sm">
              <NewsletterSignup source="home" compact heading="Get the next campaign by email" />
            </div>
          )}
        </div>

        <FooterCol title="This site" className="md:col-span-3">
          <Link to="/#who">Who we are</Link>
          <Link to="/write">Write a letter</Link>
          <Link to="/about">About</Link>
          <Link to="/guide">Letter-writing guide</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/safety">Safety</Link>
          <Link to="/helplines">Helplines</Link>
          <a href={CLUB_SIGNUP_FORM_URL} target="_blank" rel="noopener noreferrer">{home.signUp.cta}</a>
        </FooterCol>

        <FooterCol title="Dear Future Me" className="md:col-span-3">
          <a href={DFM_URL} target="_blank" rel="noopener noreferrer">Website</a>
          <a href={DFM_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram</a>
        </FooterCol>
      </div>


      <div className="flex items-end justify-between gap-6 pb-8">
        <div className="font-comfortaa text-[0.7rem] text-ink-muted">
          <p>© {YEAR} International Letters for Mental Health Alliance</p>
          <p className="mt-3">
            Designed with <Heart size={11} strokeWidth={0} aria-hidden="true" className="inline -translate-y-px fill-green-deep" />
            <span className="sr-only">love</span> by Nikhilesh Suravarjjala
          </p>
          <p className="caption mt-1 text-[0.85rem] text-ink-muted">Designing these cranes took a while... 😅</p>
        </div>
        <Crane className="w-20" />
      </div>
    </footer>
  );
}

function FooterCol({ title, className = '', children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <p className="label mb-4 text-ink">{title}</p>
      <div className="flex flex-col text-[0.98rem] text-ink-muted [&_a]:py-2.5 [&_a:hover]:text-ink-deep [&_a:hover]:underline [&_a]:underline-offset-4 [&_a]:w-fit [&_a]:transition-colors">
        {children}
      </div>
    </div>
  );
}
