import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaArrowUp, FaStar, FaChevronRight } from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';
import { useBooking } from '../context/BookingContext';

interface Metric { label: string; before: number; after: number; suffix: string; prefix?: string; }
interface Project {
  id: number; title: string; slug: string; client: string; clientType?: string;
  industry?: string; category: string; tag?: string; timeline?: string; gradient: string;
  metrics: Metric[]; result?: string; testimonialAuthor?: string; testimonialRole?: string;
  isFeatured: boolean; sortOrder: number;
}

const CATEGORIES = ['All', 'SEO', 'Content Writing', 'Technical SEO', 'Local SEO', 'Link Building'];

function ProjectCard({ p }: { p: Project }) {
  const topMetric = p.metrics[0];
  const pct = topMetric ? Math.round(((topMetric.after - topMetric.before) / Math.max(topMetric.before, 1)) * 100) : 0;
  const secondaryMetric = p.metrics[1];

  return (
    <Link to={`/portfolio/${p.slug}`}
      className="group bg-white dark:bg-[#1E293B] rounded-3xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden hover:border-[#6366F1]/50 hover:shadow-xl hover:shadow-[#6366F1]/10 hover:-translate-y-1 transition-all duration-300 block">

      {/* Gradient header */}
      <div className={`bg-gradient-to-br ${p.gradient} p-6 relative overflow-hidden`}>
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,white,transparent)]" />

        <div className="flex items-start justify-between mb-4">
          <div>
            {p.tag && (
              <span className="inline-block text-[11px] font-bold uppercase tracking-widest rounded-full px-3 py-1 mb-3 bg-white/20 text-white backdrop-blur-sm">
                {p.tag}
              </span>
            )}
            <h3 className="text-white font-extrabold text-xl font-serif leading-tight">{p.client}</h3>
            {p.clientType && <p className="text-white/70 text-sm mt-0.5">{p.clientType}</p>}
          </div>
          {p.timeline && (
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-3 py-2 text-center shrink-0">
              <div className="text-white font-bold text-xs">{p.timeline}</div>
              {p.industry && <div className="text-white/60 text-[10px] mt-0.5">{p.industry}</div>}
            </div>
          )}
        </div>

        {/* Top metric highlight */}
        {topMetric && (
          <div className="bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-white/70 text-[10px] uppercase tracking-widest font-bold">{topMetric.label}</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-white/60 text-sm line-through tabular-nums">
                  {topMetric.prefix ?? ''}{topMetric.before.toLocaleString()}{topMetric.suffix}
                </span>
                <span className="text-white font-extrabold text-xl tabular-nums">
                  {topMetric.prefix ?? ''}{topMetric.after.toLocaleString()}{topMetric.suffix}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1.5">
              <FaArrowUp size={10} className="text-white" />
              <span className="text-white font-black text-sm">+{pct}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-bold text-[#0F172A] dark:text-white text-base">{p.title}</h4>
            <span className="inline-block mt-1 bg-[#6366F1]/10 dark:bg-[#6366F1]/20 text-[#6366F1] text-xs rounded-full px-2.5 py-0.5 font-bold">
              {p.category}
            </span>
          </div>
          {p.isFeatured && (
            <FaStar className="text-amber-400 shrink-0 mt-1" size={14} />
          )}
        </div>

        {p.result && (
          <p className="text-[#334155] dark:text-[#94A3B8] text-sm leading-relaxed mb-4 line-clamp-2">{p.result}</p>
        )}

        {p.metrics.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {topMetric && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2.5 py-1 text-[10px] font-bold">
                {topMetric.label}: {topMetric.prefix ?? ''}{topMetric.after.toLocaleString()}{topMetric.suffix}
              </span>
            )}
            {secondaryMetric && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F8FAFC] dark:bg-[#0F172A] text-[#64748B] dark:text-[#94A3B8] px-2.5 py-1 text-[10px] font-bold border border-[#E2E8F0] dark:border-[#334155]">
                {secondaryMetric.label}: {secondaryMetric.prefix ?? ''}{secondaryMetric.after.toLocaleString()}{secondaryMetric.suffix}
              </span>
            )}
          </div>
        )}

        {/* All metrics mini-grid */}
        {p.metrics.length > 1 && (
          <div className="grid grid-cols-2 gap-2 mb-4">
            {p.metrics.slice(0, 4).map(m => {
              const lift = Math.round(((m.after - m.before) / Math.max(m.before, 1)) * 100);
              return (
                <div key={m.label} className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-xl px-3 py-2">
                  <p className="text-[#94A3B8] text-[9px] font-bold uppercase tracking-widest">{m.label}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-sm tabular-nums">
                      {m.prefix ?? ''}{m.after.toLocaleString()}{m.suffix}
                    </span>
                    <span className="text-emerald-500 text-[9px] font-bold">+{lift}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-1.5 text-[#6366F1] text-sm font-bold group-hover:gap-3 transition-all">
          View Full Case Study <FaChevronRight size={10} />
        </div>
      </div>
    </Link>
  );
}

export default function PortfolioPage() {
  const [projects,  setProjects]  = useState<Project[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState('All');
  const { open: openBooking } = useBooking();

  useEffect(() => {
    fetch('/api/portfolio')
      .then(r => r.json())
      .then(d => setProjects(d.projects ?? []))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...Array.from(new Set(projects.map(p => p.category)))];
  const filtered   = filter === 'All' ? projects : projects.filter(p => p.category === filter);

  return (
    <>
      <Helmet>
        <title>Portfolio & Case Studies | Ali Raza — SEO & Content Writer</title>
        <meta name="description" content="Real client case studies with verified before/after metrics. See how Ali Raza has helped 120+ brands grow organic traffic and rank on page one." />
      </Helmet>

      {/* Hero */}
      <div className="bg-gradient-to-b from-[#0F172A] to-[#1E293B] pt-24 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[#6366F1]/20 text-[#818CF8] rounded-full px-4 py-2 text-xs font-bold uppercase tracking-widest mb-6">
            <HiSparkles size={12} /> Real Results
          </div>
          <h1 className="font-serif text-5xl md:text-6xl font-bold text-white mb-5 leading-tight">
            Case Studies &<br />Client Results
          </h1>
          <p className="text-[#94A3B8] text-lg max-w-2xl mx-auto leading-relaxed mb-8">
            Every metric is from an actual client engagement — no estimates, no projections.
            Just verified numbers from brands that trusted the process.
          </p>

          {/* Aggregate stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { v: '120+', l: 'Clients Served'     },
              { v: '300%', l: 'Avg Traffic Growth'  },
              { v: '94%',  l: 'Retention Rate'      },
              { v: '5.0★', l: 'Average Rating'      },
            ].map(s => (
              <div key={s.l} className="bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-center">
                <div className="text-[#818CF8] font-extrabold text-2xl font-serif">{s.v}</div>
                <div className="text-[#94A3B8] text-xs mt-1">{s.l}</div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button onClick={openBooking}
              className="inline-flex items-center justify-center gap-2 bg-[#6366F1] text-white rounded-full px-7 py-3.5 font-bold hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-500/20 transition-all duration-300">
              <HiSparkles size={15} /> Start Your Growth Plan
            </button>
            <Link to="/about" className="inline-flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white rounded-full px-7 py-3.5 font-bold hover:bg-white/10 transition-all duration-300">
              See How I Work <FaChevronRight size={11} />
            </Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="bg-[#F8FAFC] dark:bg-[#0F172A] min-h-screen">
        <div className="max-w-7xl mx-auto px-6 py-12">

          {/* Filter tabs */}
          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2 mb-10 justify-center">
              {categories.map(c => (
                <button key={c} onClick={() => setFilter(c)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200 ${
                    filter === c
                      ? 'bg-[#6366F1] text-white shadow-md shadow-indigo-200 dark:shadow-indigo-900/30'
                      : 'bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#334155] dark:text-[#94A3B8] hover:border-[#6366F1] hover:text-[#6366F1]'
                  }`}>
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="mb-8 grid md:grid-cols-3 gap-4">
            {[
              { title: 'Before / after proof', text: 'Every case study shows measurable change, not vague claims.' },
              { title: 'Strategy first', text: 'You can see the exact levers used to unlock growth.' },
              { title: 'Conversion focused', text: 'Each page ends with a clear next step to book a call.' },
            ].map(item => (
              <div key={item.title} className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4">
                <p className="text-[#0F172A] dark:text-white font-bold text-sm mb-1">{item.title}</p>
                <p className="text-[#64748B] dark:text-[#94A3B8] text-sm leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-60">
              <svg className="animate-spin h-8 w-8 text-[#6366F1]" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-[#94A3B8]">
              <p className="text-lg font-medium">No case studies in this category yet.</p>
              <button onClick={() => setFilter('All')} className="mt-3 text-[#6366F1] text-sm font-bold hover:underline">
                View all →
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map(p => <ProjectCard key={p.id} p={p} />)}
            </div>
          )}

          {/* Bottom CTA */}
          {!loading && filtered.length > 0 && (
            <div className="mt-16 text-center">
              <p className="text-[#94A3B8] text-sm mb-4">Ready to be the next success story?</p>
              <button onClick={openBooking}
                className="inline-flex items-center gap-2 bg-[#6366F1] text-white rounded-full px-8 py-4 font-bold text-base hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-200 dark:hover:shadow-indigo-900/40 hover:scale-105 transition-all duration-300">
                <HiSparkles size={16} /> Book a Free Strategy Call
              </button>
              <p className="text-[#94A3B8] text-xs mt-3">No contracts. No obligations. Just results.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
