import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isLanding = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const headerBg = isLanding && !scrolled
    ? 'bg-transparent'
    : 'bg-white/95 backdrop-blur-md shadow-sm border-b border-skin-100';

  const textColor = isLanding && !scrolled ? 'text-white' : 'text-navy-900';
  const logoColor = isLanding && !scrolled ? 'text-white' : 'text-navy-900';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${headerBg}`}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className={`font-serif text-xl font-medium tracking-wide transition-colors duration-300 ${logoColor}`}>
          MySkin<span className={`${isLanding && !scrolled ? 'text-gold-300' : 'text-gold-500'} transition-colors duration-300`}>Code</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className={`text-sm font-sans transition-colors duration-300 hover:opacity-70 ${textColor}`}>
            Strona główna
          </Link>
          <Link to="/analiza" className={`text-sm font-sans transition-colors duration-300 hover:opacity-70 ${textColor}`}>
            Analiza skóry
          </Link>
          <a href="#jak-to-dziala" className={`text-sm font-sans transition-colors duration-300 hover:opacity-70 ${textColor}`}>
            Jak to działa
          </a>
        </nav>

        <div className="hidden md:block">
          <Link
            to="/analiza"
            className={`text-sm font-sans font-medium px-5 py-2 rounded-full border transition-all duration-300 hover:-translate-y-0.5
              ${isLanding && !scrolled
                ? 'border-white text-white hover:bg-white hover:text-navy-900'
                : 'border-navy-800 text-navy-800 hover:bg-navy-800 hover:text-white'
              }`}
          >
            Rozpocznij analizę
          </Link>
        </div>

        <button
          className={`md:hidden p-2 ${textColor}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <div className="w-5 flex flex-col gap-1">
            <span className={`block h-0.5 w-full bg-current transition-all duration-200 ${menuOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
            <span className={`block h-0.5 w-full bg-current transition-all duration-200 ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`block h-0.5 w-full bg-current transition-all duration-200 ${menuOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
          </div>
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-skin-100 px-6 py-4 flex flex-col gap-4">
          <Link to="/" className="text-navy-800 font-sans text-sm" onClick={() => setMenuOpen(false)}>Strona główna</Link>
          <Link to="/analiza" className="text-navy-800 font-sans text-sm" onClick={() => setMenuOpen(false)}>Analiza skóry</Link>
          <a href="#jak-to-dziala" className="text-navy-800 font-sans text-sm" onClick={() => setMenuOpen(false)}>Jak to działa</a>
          <Link to="/analiza" className="btn-primary text-center" onClick={() => setMenuOpen(false)}>Rozpocznij analizę</Link>
        </div>
      )}
    </header>
  );
}
