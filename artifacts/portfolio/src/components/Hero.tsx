import { useState, useEffect, useRef } from 'react';
import { useCountUp } from '../hooks/useCountUp';
import { useBooking } from '../context/BookingContext';
import { useSiteContent } from '../context/SiteContentContext';

const BASE_VIEWS = 2847;

function useVisitorCount() {
  const [count, setCount] = useState(BASE_VIEWS);
  useEffect(() => {
    const stored = localStorage.getItem('portfolio_visits');
    const visits = stored ? parseInt(stored, 10) : 0;
    const newVisits = visits + 1;
    localStorage.setItem('portfolio_visits', String(newVisits));
    setCount(BASE_VIEWS + newVisits);
  }, []);
  return count;
}

export default function Hero() {
  const { content } = useSiteContent();
  const h = content.hero;
  const visitorCount = useVisitorCount();
  const statsRef = useRef<HTMLDivElement>(null);
  const projects = useCountUp({ target: h.statsProjects, duration: 1600 });
  const clients = useCountUp({ target: h.statsClients, duration: 1400 });
  const years = useCountUp({ target: h.statsYears, duration: 1000 });
  const { open: openBooking } = useBooking();

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative min-h-[90vh] flex items-center overflow-hidden bg-[#F8FAFC] dark:bg-[#0F172A] transition-colors duration-300">
      {/* Base Grid Pattern */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{ backgroundImage: 'radial-gradient(#6366F1 1px, transparent 1px)', backgroundSize: '30px 30px', opacity: 0.05 }}
      />

      {/* Animated Subtle Gradient Orbs */}
      <div className="absolute -top-[20%] -right-[10%] w-[600px] h-[600px] bg-indigo-300/30 dark:bg-indigo-600/20 rounded-full blur-[120px] animate-pulse pointer-events-none mix-blend-multiply dark:mix-blend-screen z-0" />
      <div className="absolute -bottom-[20%] -left-[10%] w-[600px] h-[600px] bg-purple-300/30 dark:bg-purple-600/20 rounded-full blur-[120px] animate-pulse pointer-events-none mix-blend-multiply dark:mix-blend-screen z-0" style={{ animationDelay: '2s' }} />

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32 pb-16 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div data-aos="fade-up" data-aos-duration="700">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <div className="inline-flex items-center gap-2.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-full px-4 py-1.5 text-sm font-medium">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                {h.availabilityText}
              </div>
              <div className="inline-flex items-center gap-1.5 bg-[#F8FAFC] dark:bg-white/5 border border-[#E2E8F0] dark:border-white/10 rounded-full px-3 py-1.5 text-xs text-[#94A3B8] dark:text-white/50">
                <span className="relative flex h-1.5 w-1.5"><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#6366F1]" /></span>
                {visitorCount.toLocaleString()} profile views
              </div>
            </div>

            <h1 className="font-serif text-5xl md:text-6xl font-extrabold text-[#0F172A] dark:text-white leading-tight mb-4">
              {h.headlinePart1}{' '}
              <span className="text-[#6366F1]">{h.headlineHighlight}</span>{' '}
              {h.headlinePart2}
            </h1>

            <p className="text-[#94A3B8] text-xl font-medium mb-3">{h.subtitle}</p>
            <p className="text-[#334155] dark:text-[#94A3B8] leading-relaxed mb-8 max-w-lg">{h.description}</p>

            <div className="flex flex-wrap gap-4 mb-10">
              <button
                onClick={openBooking}
                className="bg-[#6366F1] text-white rounded-full px-8 py-3 font-semibold hover:bg-indigo-700 hover:scale-105 transition-all duration-300"
              >
                {h.ctaPrimaryText}
              </button>
              <button
                onClick={() => scrollTo('portfolio')}
                className="border-2 border-[#6366F1] text-[#6366F1] rounded-full px-8 py-3 font-semibold hover:bg-[#6366F1] hover:text-white transition-all duration-300"
              >
                {h.ctaSecondaryText}
              </button>
            </div>

            <div
              ref={(el) => {
                statsRef.current = el;
                (projects.ref as React.MutableRefObject<HTMLElement | null>).current = el;
                (clients.ref as React.MutableRefObject<HTMLElement | null>).current = el;
                (years.ref as React.MutableRefObject<HTMLElement | null>).current = el;
              }}
              className="flex items-center gap-6 flex-wrap"
            >
              <div className="text-center">
                <div className="text-2xl font-bold font-serif text-[#0F172A] dark:text-white tabular-nums">{projects.count}+</div>
                <div className="text-sm text-[#94A3B8]">Projects</div>
              </div>
              <div className="w-px h-10 bg-[#E2E8F0] dark:bg-[#1E293B]" />
              <div className="text-center">
                <div className="text-2xl font-bold font-serif text-[#0F172A] dark:text-white tabular-nums">{clients.count}+</div>
                <div className="text-sm text-[#94A3B8]">Happy Clients</div>
              </div>
              <div className="w-px h-10 bg-[#E2E8F0] dark:bg-[#1E293B]" />
              <div className="text-center">
                <div className="text-2xl font-bold font-serif text-[#0F172A] dark:text-white tabular-nums">{years.count}</div>
                <div className="text-sm text-[#94A3B8]">Years Exp.</div>
              </div>
            </div>
          </div>

          <div className="relative flex justify-center" data-aos="fade-left" data-aos-delay="200" data-aos-duration="700">
            <div className="relative w-full max-w-md">
              <div className="rounded-3xl bg-gradient-to-br from-[#6366F1]/20 to-indigo-100 dark:from-[#6366F1]/10 dark:to-indigo-900/30 p-6 aspect-square flex items-center justify-center shadow-xl overflow-hidden">
                {h.photoUrl ? (
                  <img src={h.photoUrl} alt="Ali Raza" className="w-full h-full object-cover rounded-2xl dark:opacity-90 transition-opacity" />
                ) : (
                  <div className="w-full h-full rounded-2xl bg-gradient-to-br from-[#6366F1]/30 to-indigo-200 dark:from-[#6366F1]/20 dark:to-indigo-800/40 flex items-center justify-center">
                    <div className="text-center text-[#6366F1]/60">
                      <div className="text-6xl mb-3">👤</div>
                      <p className="text-sm font-medium text-[#6366F1]/80">Your Photo Here</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="absolute -bottom-4 -left-6 bg-white dark:bg-[#1E293B] shadow-xl rounded-xl px-4 py-3 flex items-center gap-2 border border-[#E2E8F0] dark:border-[#334155]">
                <span className="text-yellow-400">⭐</span>
                <div>
                  <div className="text-xs font-bold text-[#0F172A] dark:text-white">{h.badgeRating}</div>
                  <div className="text-xs text-[#94A3B8]">{h.badgeReviews}</div>
                </div>
              </div>

              <div className="absolute -top-4 -right-4 bg-white dark:bg-[#1E293B] shadow-xl rounded-xl px-4 py-3 flex items-center gap-2 border border-[#E2E8F0] dark:border-[#334155]">
                <span>📈</span>
                <div>
                  <div className="text-xs font-bold text-[#0F172A] dark:text-white">{h.badgeTraffic}</div>
                  <div className="text-xs text-[#94A3B8]">{h.badgeTrafficSub}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
