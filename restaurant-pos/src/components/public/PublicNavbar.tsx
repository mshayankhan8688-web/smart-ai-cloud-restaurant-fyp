import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, UtensilsCrossed } from 'lucide-react';
import { RESTAURANT } from '@/data/restaurant';
import { APP_TAGLINE } from '@/utils/constants';

const navLinks = [
  { to: '/#home', label: 'Home' },
  { to: '/#ai', label: 'AI Features' },
  { to: '/#about', label: 'About' },
  { to: '/#tech', label: 'Tech' },
  { to: '/#menu', label: 'Menu' },
  { to: '/#contact', label: 'Contact' },
];

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  const isHome = location.pathname === '/';
  const solid = scrolled || !isHome;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        solid
          ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-secondary-200'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 group">
            <div
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                solid
                  ? 'bg-primary-600 text-white'
                  : 'bg-white/15 backdrop-blur border border-white/30 text-white'
              }`}
            >
              <UtensilsCrossed size={20} />
            </div>
            <div className="max-w-[14rem] sm:max-w-[18rem] lg:max-w-[22rem]">
              <p
                className={`font-display text-xs sm:text-sm font-bold leading-snug ${
                  solid ? 'text-secondary-900' : 'text-white'
                }`}
              >
                {RESTAURANT.name}
              </p>
              <p
                className={`text-[9px] uppercase tracking-[0.12em] mt-0.5 ${
                  solid ? 'text-primary-600' : 'text-white/70'
                }`}
              >
                {APP_TAGLINE}
              </p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium tracking-wide transition-colors hover:text-primary-500 ${
                  solid ? 'text-secondary-700' : 'text-white/90 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/#results"
              className={`px-5 py-2.5 text-sm font-semibold rounded-full border transition-all ${
                solid
                  ? 'border-primary-600 text-primary-600 hover:bg-primary-50'
                  : 'border-white/60 text-white hover:bg-white/10'
              }`}
            >
              FYP Goals
            </Link>
            <Link
              to="/login"
              className="px-5 py-2.5 text-sm font-semibold rounded-full bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-900/20 transition-all"
            >
              Staff Login
            </Link>
          </div>

          <button
            onClick={() => setOpen(!open)}
            className={`lg:hidden p-2 rounded-lg ${
              solid ? 'text-secondary-700' : 'text-white'
            }`}
            aria-label="Toggle menu"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-white border-t border-secondary-200 animate-slide-up">
          <nav className="flex flex-col px-4 py-4 gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="px-4 py-3 text-secondary-700 font-medium rounded-xl hover:bg-secondary-50"
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/#results"
              className="mx-4 mt-2 py-3 text-center font-semibold text-primary-600 border border-primary-200 rounded-full"
            >
              FYP Goals
            </Link>
            <Link
              to="/login"
              className="mx-4 mt-2 py-3 text-center font-semibold text-white bg-primary-600 rounded-full"
            >
              Staff Login
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
