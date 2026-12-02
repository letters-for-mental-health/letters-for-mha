import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import logo from '../../assets/brand/dfm_logo_main.png';
import { scrollToId } from '../motion/smooth';
import { track } from '../../lib/analytics';

const NAV_SECTIONS = [
  { id: 'who', label: 'Who we are' },
  { id: 'clubs', label: 'Clubs' },
] as const;

export function Navbar() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  // The menu remembers the path it was opened on, so a route change closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes the mobile menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // On the home page, section links scroll in place; elsewhere they route to /#id.
  const onSectionClick = (e: React.MouseEvent, id: string) => {
    setOpenOn(null);
    track('nav_clicked', { target: id });
    if (pathname === '/' && scrollToId(id)) {
      e.preventDefault();
      history.replaceState(null, '', `#${id}`);
    }
  };

  const linkCls = 'inline-flex min-h-[44px] items-center font-comfortaa text-[0.8rem] font-semibold text-ink-muted transition-colors hover:text-ink-deep';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        scrolled || open ? 'bg-cream shadow-[0_1px_0_rgba(34,55,42,0.12)]' : ''
      }`}
    >
      <nav className="mx-auto flex h-[72px] max-w-page items-center justify-between px-4 sm:px-8" aria-label="Main">
        <Link to="/" className="group flex min-h-[44px] items-center gap-3">
          <img src={logo} alt="" width={36} height={35} className="h-9 w-9 transition-transform duration-300 ease-paper group-hover:-rotate-6" />
          <span className="flex flex-col leading-none">
            <span className="display text-[1.1rem] tracking-tight text-ink">LMHA</span>
            <span className="mt-1 font-comfortaa text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">A DFM initiative</span>
            <span className="sr-only">, International Letters for Mental Health Alliance, home</span>
          </span>
        </Link>

        <div className="hidden items-center gap-5 whitespace-nowrap lg:gap-8 md:flex">
          {NAV_SECTIONS.map((s) => (
            <Link key={s.id} to={`/#${s.id}`} onClick={(e) => onSectionClick(e, s.id)} className={linkCls}>
              {s.label}
            </Link>
          ))}
          <NavLink to="/about" onClick={() => track('nav_clicked', { target: 'about' })} className={({ isActive }) => `${linkCls} ${isActive ? 'text-ink' : ''}`}>
            About
          </NavLink>
          <NavLink to="/guide" onClick={() => track('nav_clicked', { target: 'guide' })} className={({ isActive }) => `${linkCls} ${isActive ? 'text-ink' : ''}`}>
            Guide
          </NavLink>
          <Link to="/write" onClick={() => track('nav_clicked', { target: 'write' })} className="btn-primary !min-h-[44px] !px-5 !py-2.5 !text-[0.8rem]">
            Write a letter
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2.5 grid h-11 w-11 place-items-center rounded-full text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
        </button>
      </nav>

      <div
        id="mobile-nav"
        className={`grid overflow-hidden transition-[grid-template-rows] duration-300 ease-paper md:hidden ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        {/* inert while closed: hidden links leave the tab order and the accessibility tree. */}
        <div className="min-h-0" inert={!open}>
          <div className="flex flex-col gap-1 px-4 pb-6 pt-2">
            {NAV_SECTIONS.map((s) => (
              <Link key={s.id} to={`/#${s.id}`} onClick={(e) => onSectionClick(e, s.id)} className="border-b border-ink/10 py-3 font-serif text-xl text-ink">
                {s.label}
              </Link>
            ))}
            <Link to="/about" className="border-b border-ink/10 py-3 font-serif text-xl text-ink">
              About
            </Link>
            <Link to="/guide" className="border-b border-ink/10 py-3 font-serif text-xl text-ink">
              Letter-writing guide
            </Link>
            <Link to="/write" onClick={() => track('nav_clicked', { target: 'write' })} className="btn-primary mt-5 self-start">
              Write a letter
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
