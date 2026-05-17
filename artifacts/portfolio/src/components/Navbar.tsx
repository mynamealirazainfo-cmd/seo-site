import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HiMenuAlt3, HiX, HiSun, HiMoon } from 'react-icons/hi';
import { useTheme } from '../context/ThemeContext';
import { useBooking } from '../context/BookingContext';
import { useSiteContent } from '../context/SiteContentContext';

const profilePhoto = '/avatar_icon.jpg';

const sectionLinks = [
  { label: 'About', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'Portfolio', id: 'portfolio' },
];

export default function Navbar() {
  const { content } = useSiteContent();
  const tickerItems = content.ticker.items;
  const doubled = [...tickerItems, ...tickerItems];
  const g = content.global;

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { open: openBooking } = useBooking();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/' || location.pathname === '';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    if (isHome) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 300);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="w-full bg-[#6366F1] overflow-hidden py-2" aria-label="Social proof ticker">
        <div className="flex whitespace-nowrap animate-ticker will-change-transform">
          {doubled.map((item, i) => (
            <span key={i} className="inline-flex items-center gap-2 text-white/90 text-[11px] font-medium px-8">
              {item}
              <span className="text-white/30 select-none">•</span>
            </span>
          ))}
        </div>
      </div>

      <div className={`w-full transition-all duration-300 ${scrolled ? 'bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-xl shadow-lg shadow-black/5' : 'bg-white dark:bg-[#0F172A]'
        } border-b border-[#E2E8F0]/80 dark:border-[#1E293B]`}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2 shrink-0 group" aria-label="Home">
            <span className="w-8 h-8 rounded-lg overflow-hidden bg-[#6366F1] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-200">
              <img src={profilePhoto} alt="Ali Raza" className="w-full h-full object-cover" />
            </span>
            <span className="text-lg font-extrabold font-serif tracking-tight text-[#0F172A] dark:text-white group-hover:text-[#6366F1] dark:group-hover:text-[#6366F1] transition-colors duration-200">
              {g.name}<span className="text-[#6366F1]">.</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 flex-1 justify-center" aria-label="Main navigation">
            {sectionLinks.map((link) => (
              <button key={link.id} onClick={() => scrollTo(link.id)}
                className="relative px-3 py-2 text-[#334155] dark:text-[#94A3B8] hover:text-[#6366F1] dark:hover:text-[#6366F1] font-medium transition-colors duration-200 text-sm rounded-lg hover:bg-[#6366F1]/5 dark:hover:bg-[#6366F1]/10 group">
                {link.label}
                <span className="absolute bottom-1 left-3 right-3 h-0.5 bg-[#6366F1] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left" />
              </button>
            ))}
            <Link to="/blog" className={`relative px-3 py-2 font-medium transition-colors duration-200 text-sm rounded-lg group ${isActive('/blog') ? 'text-[#6366F1] bg-[#6366F1]/8' : 'text-[#334155] dark:text-[#94A3B8] hover:text-[#6366F1] dark:hover:text-[#6366F1] hover:bg-[#6366F1]/5'}`}>
              Blog
              {isActive('/blog') && <span className="absolute bottom-1 left-3 right-3 h-0.5 bg-[#6366F1] rounded-full" />}
            </Link>
            <button onClick={() => scrollTo('contact')} className="relative px-3 py-2 text-[#334155] dark:text-[#94A3B8] hover:text-[#6366F1] dark:hover:text-[#6366F1] font-medium transition-colors duration-200 text-sm rounded-lg hover:bg-[#6366F1]/5 dark:hover:bg-[#6366F1]/10 group">
              Contact
              <span className="absolute bottom-1 left-3 right-3 h-0.5 bg-[#6366F1] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left" />
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <Link to="/about" className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${isActive('/about') ? 'bg-[#6366F1]/10 text-[#6366F1]' : 'text-[#334155] dark:text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/5'}`}>
              About Me
            </Link>
            <button onClick={toggle} className="w-9 h-9 rounded-xl flex items-center justify-center text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/10 dark:hover:bg-[#6366F1]/20 transition-all duration-200" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
              {theme === 'dark' ? <HiSun size={18} /> : <HiMoon size={18} />}
            </button>
            <button onClick={openBooking} className="bg-[#6366F1] text-white rounded-xl px-5 py-2 text-sm font-semibold hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900/30 hover:scale-105 transition-all duration-200">
              Book a Call
            </button>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <button onClick={toggle} className="w-9 h-9 rounded-xl flex items-center justify-center text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/10 transition-all duration-200" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
              {theme === 'dark' ? <HiSun size={18} /> : <HiMoon size={18} />}
            </button>
            <button onClick={() => setMenuOpen(!menuOpen)} className="w-9 h-9 rounded-xl flex items-center justify-center text-[#334155] dark:text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/10 transition-all duration-200" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
              {menuOpen ? <HiX size={20} /> : <HiMenuAlt3 size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A]">
            <nav className="flex flex-col px-6 py-4 gap-1" aria-label="Mobile navigation">
              {sectionLinks.map((link) => (
                <button key={link.id} onClick={() => scrollTo(link.id)} className="text-[#334155] dark:text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/5 font-medium transition-all text-left px-3 py-2.5 rounded-lg text-sm">
                  {link.label}
                </button>
              ))}
              <Link to="/blog" className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive('/blog') ? 'text-[#6366F1] bg-[#6366F1]/8' : 'text-[#334155] dark:text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/5'}`}>Blog</Link>
              <button onClick={() => scrollTo('contact')} className="text-[#334155] dark:text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/5 font-medium transition-all text-left px-3 py-2.5 rounded-lg text-sm">Contact</button>
              <Link to="/about" className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive('/about') ? 'text-[#6366F1] bg-[#6366F1]/8' : 'text-[#334155] dark:text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/5'}`}>About Me</Link>
              <button onClick={() => { setMenuOpen(false); openBooking(); }} className="bg-[#6366F1] text-white rounded-xl px-5 py-3 font-semibold hover:bg-indigo-700 transition-colors mt-3 text-sm">
                Book a Free Call
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
