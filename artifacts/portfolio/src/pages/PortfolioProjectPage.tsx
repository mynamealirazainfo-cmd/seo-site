import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaArrowUp, FaChevronLeft, FaQuoteLeft, FaCheckCircle, FaChevronRight } from 'react-icons/fa';
import { HiSparkles, HiLightningBolt } from 'react-icons/hi';
import { useBooking } from '../context/BookingContext';
import { useCountUp } from '../hooks/useCountUp';

interface Metric { label: string; before: number; after: number; suffix: string; prefix?: string; }
interface Project {
  id: number; title: string; slug: string; client: string; clientType?: string;
  industry?: string; category: string; tag?: string; timeline?: string; gradient: string;
  challenge?: string; strategies: string[]; metrics: Metric[]; chartData: number[];
  chartLabel?: string; result?: string; testimonialQuote?: string; testimonialAuthor?: string;
  testimonialRole?: string; isFeatured: boolean;
}

/* ── SVG Sparkline ─────────────────────────────────────────────── */
function Sparkline({ data, gradient }: { data: number[]; gradient: string }) {
  if (!data.length) return null;
  const W = 320, H = 96, pad = 8;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => ({
    x: pad + (i / (data.length - 1)) * (W - pad * 2),
    y: H - pad - ((v - min) / range) * (H - pad * 2),
  }));
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1]!.x.toFixed(1)} ${H} L ${pts[0]!.x.toFixed(1)} ${H} Z`;
  const gradId   = `sg-${gradient.replace(/\s/g, '')}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-24" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="white" stopOpacity="0.25" />
          <stop offset="100%" stopColor="white" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path d={linePath} fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={i === pts.length - 1 ? 5 : 3}
          fill="white" opacity={i === pts.length - 1 ? 1 : 0.5} />
      ))}
    </svg>
  );
}

/* ── Animated metric row ─────────────────────────────────────── */
function MetricRow({ m, triggerEl }: { m: Metric; triggerEl: HTMLElement | null }) {
  const before = useCountUp({ target: m.before, duration: 1400 });
  const after  = useCountUp({ target: m.after,  duration: 2000 });
  const pct    = Math.round(((m.after - m.before) / Math.max(m.before, 1)) * 100);

  const setRef = (el: HTMLElement | null) => {
    (before.ref as React.MutableRefObject<HTMLElement | null>).current = triggerEl;
    (after.ref  as React.MutableRefObject<HTMLElement | null>).current = triggerEl;
    void el;
  };

  return (
    <div ref={setRef} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-3 border-b border-[#E2E8F0] dark:border-[#334155] last:border-0">
      <div className="text-right">
        <div className="text-red-400 font-bold text-lg tabular-nums leading-none">
          {m.prefix ?? ''}{before.count.toLocaleString()}{m.suffix}
        </div>
        <div className="text-[#94A3B8] text-[10px] mt-0.5">Before</div>
      </div>
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-full px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap">
          <FaArrowUp size={7} />+{pct.toLocaleString()}%
        </div>
        <div className="w-px h-4 bg-[#E2E8F0] dark:bg-[#334155]" />
      </div>
      <div>
        <div className="text-emerald-600 dark:text-emerald-400 font-bold text-lg tabular-nums leading-none">
          {m.prefix ?? ''}{after.count.toLocaleString()}{m.suffix}
        </div>
        <div className="text-[#94A3B8] text-[10px] mt-0.5">After</div>
      </div>
    </div>
  );
}

export default function PortfolioProjectPage() {
  const { slug }    = useParams<{ slug: string }>();
  const navigate    = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [loading,  setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const triggerRef  = useRef<HTMLElement | null>(null);
  const { open: openBooking } = useBooking();

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/portfolio/${slug}`)
      .then(r => { if (!r.ok) throw new Error('Not found'); return r.json(); })
      .then(setProject)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A]">
        <svg className="animate-spin h-8 w-8 text-[#6366F1]" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
        </svg>
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A] text-center px-6">
        <p className="text-[#94A3B8] text-lg mb-4">Case study not found.</p>
        <Link to="/portfolio" className="text-[#6366F1] font-bold hover:underline">← Back to Portfolio</Link>
      </div>
    );
  }

  const p = project;
  const topMetric = p.metrics[0];

  return (
    <>
      <Helmet>
        <title>{p.title} — {p.client} | Ali Raza Portfolio</title>
        <meta name="description" content={p.result ?? `${p.client} case study by Ali Raza — SEO Expert & Content Writer.`} />
      </Helmet>

      {/* Breadcrumb nav */}
      <div className="bg-white dark:bg-[#1E293B] border-b border-[#E2E8F0] dark:border-[#334155]">
        <div className="max-w-4xl mx-auto px-6 h-12 flex items-center gap-2 text-sm">
          <Link to="/" className="text-[#94A3B8] hover:text-[#6366F1] transition">Home</Link>
          <FaChevronRight size={8} className="text-[#CBD5E1]" />
          <Link to="/portfolio" className="text-[#94A3B8] hover:text-[#6366F1] transition">Portfolio</Link>
          <FaChevronRight size={8} className="text-[#CBD5E1]" />
          <span className="text-[#334155] dark:text-white font-medium truncate">{p.title}</span>
        </div>
      </div>

      <div className="bg-[#F8FAFC] dark:bg-[#0F172A] min-h-screen">
        <div className="max-w-4xl mx-auto px-6 py-10">

          {/* Back link */}
          <button onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[#94A3B8] hover:text-[#6366F1] text-sm font-bold mb-8 transition">
            <FaChevronLeft size={10} /> Back to Portfolio
          </button>

          {/* Main card */}
          <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-[#E2E8F0] dark:border-[#334155] shadow-lg overflow-hidden">

            {/* Hero band */}
            <div className={`relative bg-gradient-to-br ${p.gradient} p-8 pb-6`}>
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,white,transparent)]" />
              <div className="flex items-start justify-between mb-5">
                <div>
                  {p.tag && (
                    <span className="inline-block text-[11px] font-bold uppercase tracking-widest rounded-full px-3 py-1 mb-3 bg-white/20 text-white">
                      {p.tag}
                    </span>
                  )}
                  <h1 className="text-white font-extrabold text-3xl font-serif leading-tight">{p.client}</h1>
                  {p.clientType && <p className="text-white/75 text-base mt-1">{p.clientType}</p>}
                  <p className="text-white/60 text-sm mt-0.5">{p.industry}</p>
                </div>
                {p.timeline && (
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-3 text-center shrink-0">
                    <div className="text-white font-bold text-sm">{p.timeline}</div>
                    <div className="text-white/60 text-xs mt-0.5">{p.category}</div>
                  </div>
                )}
              </div>

              {p.chartData.length > 0 && (
                <div className="mt-3">
                  <Sparkline data={p.chartData} gradient={p.gradient} />
                  {p.chartLabel && <p className="text-white/50 text-[10px] text-center mt-1">{p.chartLabel}</p>}
                </div>
              )}
            </div>

            <div className="p-8 space-y-8">

              {/* Project title */}
              <div>
                <h2 className="text-[#0F172A] dark:text-white font-extrabold text-2xl font-serif">{p.title}</h2>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="bg-[#6366F1]/10 dark:bg-[#6366F1]/20 text-[#6366F1] text-xs rounded-full px-3 py-1 font-bold">
                    {p.category}
                  </span>
                </div>
              </div>

              {/* Challenge */}
              {p.challenge && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-5 h-5 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center">
                      <span className="w-2 h-2 rounded-full bg-red-400" />
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#94A3B8]">The Challenge</span>
                  </div>
                  <p className="text-[#334155] dark:text-[#94A3B8] leading-relaxed">{p.challenge}</p>
                </div>
              )}

              {/* Strategies */}
              {p.strategies.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <HiLightningBolt className="text-[#6366F1]" size={14} />
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#94A3B8]">The Strategy</span>
                  </div>
                  <ul className="space-y-2.5">
                    {p.strategies.map((s, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <FaCheckCircle className="text-[#6366F1] shrink-0 mt-0.5" size={13} />
                        <span className="text-[#334155] dark:text-[#94A3B8] leading-relaxed">{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Metrics */}
              {p.metrics.length > 0 && (
                <div
                  ref={el => { triggerRef.current = el; }}
                  className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-2xl p-6 border border-[#E2E8F0] dark:border-[#334155]"
                >
                  <div className="flex items-center gap-2 mb-5">
                    <HiSparkles className="text-[#6366F1]" size={14} />
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#94A3B8]">Results (Before → After)</span>
                  </div>
                  {p.metrics.map(m => (
                    <div key={m.label}>
                      <p className="text-[#94A3B8] text-[11px] font-semibold uppercase tracking-widest mb-1">{m.label}</p>
                      <MetricRow m={m} triggerEl={triggerRef.current} />
                    </div>
                  ))}
                </div>
              )}

              {/* Testimonial */}
              {p.testimonialQuote && (
                <div className="bg-gradient-to-br from-[#6366F1]/5 to-indigo-50 dark:from-[#6366F1]/10 dark:to-[#1E293B] rounded-2xl p-6 border border-[#6366F1]/15 dark:border-[#6366F1]/20">
                  <FaQuoteLeft className="text-[#6366F1]/40 mb-3" size={24} />
                  <p className="text-[#334155] dark:text-[#94A3B8] leading-relaxed italic mb-5">
                    "{p.testimonialQuote}"
                  </p>
                  {p.testimonialAuthor && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6366F1] to-indigo-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                        {p.testimonialAuthor.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-[#0F172A] dark:text-white text-sm">{p.testimonialAuthor}</div>
                        {p.testimonialRole && <div className="text-[#94A3B8] text-xs">{p.testimonialRole}</div>}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Key result strip */}
              {p.result && (
                <div className="flex items-start gap-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl px-5 py-4">
                  <FaArrowUp className="text-emerald-500 shrink-0 mt-0.5" size={13} />
                  <p className="text-emerald-700 dark:text-emerald-400 font-medium leading-snug">{p.result}</p>
                </div>
              )}

              {topMetric && (
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0F172A] p-5">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-2">Biggest Win</p>
                    <p className="text-[#0F172A] dark:text-white font-bold text-lg mb-1">{topMetric.label}</p>
                    <div className="flex items-end gap-2">
                      <span className="text-red-400 line-through text-sm font-semibold tabular-nums">{topMetric.prefix ?? ''}{topMetric.before.toLocaleString()}{topMetric.suffix}</span>
                      <span className="text-emerald-600 dark:text-emerald-400 text-2xl font-extrabold tabular-nums">{topMetric.prefix ?? ''}{topMetric.after.toLocaleString()}{topMetric.suffix}</span>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0F172A] p-5">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-2">How we won</p>
                    <p className="text-[#334155] dark:text-[#94A3B8] text-sm leading-relaxed">
                      We paired technical fixes, content depth, and search intent alignment to create a repeatable growth engine.
                    </p>
                  </div>
                </div>
              )}

              {/* CTA */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button onClick={openBooking}
                  className="flex-1 bg-[#6366F1] text-white rounded-2xl py-4 font-bold hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-200 dark:hover:shadow-indigo-900/30 transition-all duration-200 flex items-center justify-center gap-2">
                  <HiSparkles size={16} /> Get Similar Results
                </button>
                <Link to="/portfolio"
                  className="flex-1 border-2 border-[#6366F1] text-[#6366F1] rounded-2xl py-4 font-bold hover:bg-[#6366F1]/5 transition text-center">
                  View All Case Studies
                </Link>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#6366F1] to-indigo-700 p-6 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/70 mb-2">Next step</p>
                <h3 className="font-extrabold text-2xl font-serif mb-2">Want a case study like this?</h3>
                <p className="text-white/75 text-sm leading-relaxed mb-4">Book a strategy call and I’ll map your quickest path to measurable SEO growth.</p>
                <button onClick={openBooking} className="inline-flex items-center gap-2 bg-white text-[#6366F1] rounded-full px-5 py-3 font-bold hover:bg-white/90 transition">
                  <HiSparkles size={14} /> Book a Call
                </button>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <p className="text-center text-[#94A3B8] text-xs mt-6">No contracts. No obligations. Just results.</p>
        </div>
      </div>
    </>
  );
}
