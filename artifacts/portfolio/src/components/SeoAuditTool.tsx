import { useState, useRef } from 'react';
import {
  FaCheckCircle, FaTimesCircle, FaExclamationTriangle,
  FaSearch, FaTachometerAlt, FaFileAlt, FaShareAlt,
  FaLock, FaMobile, FaLink, FaRobot, FaCode, FaHeading,
  FaAlignLeft, FaImage, FaFacebook, FaTwitter, FaGlobe,
} from 'react-icons/fa';
import { HiSparkles, HiLightningBolt } from 'react-icons/hi';
import { useBooking } from '../context/BookingContext';

/* ─── types (mirror the API response) ──────────────────────── */
interface CheckResult {
  id:        string;
  label:     string;
  status:    'pass' | 'fail' | 'warn';
  detail:    string;
  points:    number;
  pointsMax: number;
}
interface AuditCategory { name: string; checks: CheckResult[] }
interface AuditResult {
  url:        string;
  score:      number;
  loadTime:   number;
  wordCount:  number;
  title:      string;
  metaDesc:   string;
  categories: AuditCategory[];
}

/* ─── icon map ──────────────────────────────────────────────── */
const CHECK_ICONS: Record<string, React.ReactNode> = {
  https:     <FaLock    size={13} />,
  speed:     <FaTachometerAlt size={13} />,
  mobile:    <FaMobile  size={13} />,
  canonical: <FaLink    size={13} />,
  robots:    <FaRobot   size={13} />,
  schema:    <FaCode    size={13} />,
  title:     <FaHeading size={13} />,
  desc:      <FaFileAlt size={13} />,
  h1:        <FaHeading size={13} />,
  h2:        <FaHeading size={13} />,
  words:     <FaAlignLeft size={13} />,
  imgs:      <FaImage   size={13} />,
  og:        <FaFacebook size={13} />,
  twitter:   <FaTwitter size={13} />,
  hreflang:  <FaGlobe   size={13} />,
};

const CAT_ICONS: Record<string, React.ReactNode> = {
  'Technical SEO':   <FaLock    size={14} />,
  'On-Page SEO':     <FaFileAlt size={14} />,
  'Social & Markup': <FaShareAlt size={14} />,
};

/* ─── score colour helpers ──────────────────────────────────── */
function scoreColour(s: number) {
  if (s >= 80) return { stroke: '#10B981', text: 'text-emerald-500', label: 'Excellent', bg: 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30' };
  if (s >= 60) return { stroke: '#F59E0B', text: 'text-amber-500',   label: 'Needs Work', bg: 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30' };
  return        { stroke: '#EF4444', text: 'text-red-500',   label: 'Poor',       bg: 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30' };
}

function statusIcon(s: CheckResult['status']) {
  if (s === 'pass') return <FaCheckCircle      className="text-emerald-500 shrink-0" size={14} />;
  if (s === 'fail') return <FaTimesCircle      className="text-red-500 shrink-0"     size={14} />;
  return                   <FaExclamationTriangle className="text-amber-400 shrink-0" size={13} />;
}

/* ─── animated circular gauge ───────────────────────────────── */
function ScoreGauge({ score }: { score: number }) {
  const r  = 54;
  const cx = 68;
  const cy = 68;
  const circ = 2 * Math.PI * r;
  const { stroke, text, label } = scoreColour(score);
  const dash = circ * (score / 100);

  return (
    <div className="flex flex-col items-center">
      <svg width={cx * 2} height={cy * 2} className="-rotate-90">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#E2E8F0" strokeWidth="10"
          className="dark:stroke-[#334155]" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={stroke} strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(.4,0,.2,1)' }}
        />
      </svg>
      <div className="-mt-[74px] flex flex-col items-center">
        <span className={`text-4xl font-extrabold font-serif tabular-nums ${text}`}>{score}</span>
        <span className="text-[#94A3B8] text-xs font-semibold uppercase tracking-widest mt-0.5">/100</span>
      </div>
      <span className={`mt-6 text-sm font-bold ${text}`}>{label}</span>
    </div>
  );
}

/* ─── category score bar ────────────────────────────────────── */
function CategoryBar({ cat }: { cat: AuditCategory }) {
  const earned  = cat.checks.reduce((s, c) => s + c.points, 0);
  const possible = cat.checks.reduce((s, c) => s + c.pointsMax, 0);
  const pct = Math.round((earned / possible) * 100);
  const { stroke } = scoreColour(pct);

  return (
    <div className="mb-1">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[#334155] dark:text-[#94A3B8] text-xs font-semibold flex items-center gap-1.5">
          {CAT_ICONS[cat.name]}
          {cat.name}
        </span>
        <span className="text-xs font-bold tabular-nums" style={{ color: stroke }}>{pct}%</span>
      </div>
      <div className="h-1.5 bg-[#E2E8F0] dark:bg-[#334155] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${pct}%`, background: stroke }}
        />
      </div>
    </div>
  );
}

/* ─── main component ─────────────────────────────────────────── */
export default function SeoAuditTool() {
  const [url,      setUrl]      = useState('');
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState<AuditResult | null>(null);
  const [error,    setError]    = useState('');
  const [openCat,  setOpenCat]  = useState<number | null>(0);
  const resultsRef = useRef<HTMLDivElement>(null);
  const { open: openBooking }   = useBooking();

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    let audited = url.trim();
    if (!/^https?:\/\//i.test(audited)) audited = 'https://' + audited;

    setLoading(true);
    setError('');
    setResult(null);
    setOpenCat(0);

    try {
      const res = await fetch('/api/seo-audit', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ url: audited }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Audit failed');
      setResult(data as AuditResult);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const passes  = result?.categories.flatMap(c => c.checks).filter(c => c.status === 'pass').length ?? 0;
  const warns   = result?.categories.flatMap(c => c.checks).filter(c => c.status === 'warn').length ?? 0;
  const fails   = result?.categories.flatMap(c => c.checks).filter(c => c.status === 'fail').length ?? 0;

  return (
    <section id="seo-audit" className="py-24 bg-white dark:bg-[#0F172A] transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-6">

        {/* ── Header ── */}
        <div className="text-center mb-12" data-aos="fade-up" data-aos-duration="700">
          <div className="inline-flex items-center gap-2 bg-[#6366F1]/10 text-[#6366F1] rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest mb-5">
            <HiSparkles size={13} />
            Free Tool
          </div>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#0F172A] dark:text-white mb-4 leading-tight">
            Instant SEO Health Check
          </h2>
          <p className="text-[#334155] dark:text-[#94A3B8] text-base leading-relaxed max-w-xl mx-auto">
            Enter any URL and get a free on-page SEO audit in seconds.
            15 checks across technical, on-page, and social factors — with actionable fixes.
          </p>
        </div>

        {/* ── Input form ── */}
        <div data-aos="fade-up" data-aos-delay="100" data-aos-duration="700">
          <form
            onSubmit={handleAudit}
            className="flex gap-3 bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-2 shadow-sm"
          >
            <div className="flex-1 flex items-center gap-3 px-3">
              <FaSearch className="text-[#94A3B8] shrink-0" size={14} />
              <input
                type="text"
                value={url}
                onChange={e => { setUrl(e.target.value); setError(''); }}
                placeholder="https://yourwebsite.com"
                className="flex-1 bg-transparent text-[#334155] dark:text-white text-sm placeholder:text-[#94A3B8] focus:outline-none"
                disabled={loading}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="bg-[#6366F1] text-white rounded-xl px-6 py-3 font-bold text-sm hover:bg-indigo-700 hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 whitespace-nowrap flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Analysing…
                </>
              ) : (
                <>
                  <HiLightningBolt size={14} />
                  Run Audit
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="mt-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3 text-red-600 dark:text-red-400 text-sm flex items-start gap-2">
              <FaTimesCircle className="shrink-0 mt-0.5" size={13} />
              {error}
            </div>
          )}
        </div>

        {/* ── Loading skeleton ── */}
        {loading && (
          <div className="mt-10 text-center space-y-4">
            <div className="w-14 h-14 border-4 border-[#6366F1]/20 border-t-[#6366F1] rounded-full animate-spin mx-auto" />
            <p className="text-[#94A3B8] text-sm">Fetching page and running 15 SEO checks…</p>
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {['Checking HTTPS','Reading meta tags','Counting headings','Scanning images','Verifying schema'].map(t => (
                <span key={t} className="bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#94A3B8] text-xs rounded-full px-3 py-1 animate-pulse">{t}</span>
              ))}
            </div>
          </div>
        )}

        {/* ── Results ── */}
        {result && !loading && (
          <div ref={resultsRef} className="mt-10 space-y-6">

            {/* Score hero */}
            <div
              className="bg-[#F8FAFC] dark:bg-[#1E293B] rounded-3xl border border-[#E2E8F0] dark:border-[#334155] p-8"
              data-aos="fade-up" data-aos-duration="600"
            >
              <div className="grid md:grid-cols-[auto_1fr] gap-8 items-center">

                {/* Gauge */}
                <div className="flex justify-center">
                  <ScoreGauge score={result.score} />
                </div>

                {/* Summary */}
                <div>
                  <p className="text-[#94A3B8] text-xs font-bold uppercase tracking-widest mb-1">Audited URL</p>
                  <p className="text-[#0F172A] dark:text-white font-semibold text-sm truncate mb-5">{result.url}</p>

                  {/* Pass / warn / fail chips */}
                  <div className="flex flex-wrap gap-3 mb-6">
                    <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl px-3 py-2">
                      <FaCheckCircle className="text-emerald-500" size={13} />
                      <span className="text-emerald-700 dark:text-emerald-400 text-sm font-bold">{passes} Passed</span>
                    </div>
                    <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl px-3 py-2">
                      <FaExclamationTriangle className="text-amber-400" size={12} />
                      <span className="text-amber-700 dark:text-amber-400 text-sm font-bold">{warns} Warnings</span>
                    </div>
                    <div className="flex items-center gap-2 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-3 py-2">
                      <FaTimesCircle className="text-red-500" size={13} />
                      <span className="text-red-700 dark:text-red-400 text-sm font-bold">{fails} Failed</span>
                    </div>
                  </div>

                  {/* Quick stats */}
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Load Time',   value: `${result.loadTime}ms` },
                      { label: 'Word Count',  value: `~${result.wordCount.toLocaleString()}` },
                      { label: 'Checks Run',  value: result.categories.flatMap(c => c.checks).length.toString() },
                    ].map(s => (
                      <div key={s.label} className="bg-white dark:bg-[#0F172A] rounded-xl border border-[#E2E8F0] dark:border-[#334155] p-3 text-center">
                        <div className="text-[#0F172A] dark:text-white font-bold text-sm">{s.value}</div>
                        <div className="text-[#94A3B8] text-[10px] uppercase tracking-wide">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Category score bars */}
                  <div className="mt-5 space-y-2">
                    {result.categories.map(cat => <CategoryBar key={cat.name} cat={cat} />)}
                  </div>
                </div>
              </div>
            </div>

            {/* Check accordions */}
            {result.categories.map((cat, ci) => (
              <div
                key={cat.name}
                className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden"
                data-aos="fade-up" data-aos-delay={ci * 80} data-aos-duration="600"
              >
                <button
                  onClick={() => setOpenCat(openCat === ci ? null : ci)}
                  className="w-full flex items-center justify-between px-6 py-4 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#6366F1]/10 dark:bg-[#6366F1]/20 flex items-center justify-center text-[#6366F1]">
                      {CAT_ICONS[cat.name]}
                    </div>
                    <span className="font-bold text-[#0F172A] dark:text-white text-sm">{cat.name}</span>
                    <div className="flex gap-1.5">
                      {cat.checks.filter(c => c.status === 'pass').length > 0 && (
                        <span className="bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold rounded-full px-2 py-0.5">
                          {cat.checks.filter(c => c.status === 'pass').length}✓
                        </span>
                      )}
                      {cat.checks.filter(c => c.status === 'fail').length > 0 && (
                        <span className="bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 text-[10px] font-bold rounded-full px-2 py-0.5">
                          {cat.checks.filter(c => c.status === 'fail').length}✗
                        </span>
                      )}
                    </div>
                  </div>
                  <svg className={`w-4 h-4 text-[#94A3B8] transition-transform duration-200 ${openCat === ci ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {openCat === ci && (
                  <div className="divide-y divide-[#E2E8F0] dark:divide-[#334155]">
                    {cat.checks.map(check => (
                      <div key={check.id} className={`px-6 py-4 flex items-start gap-4 ${
                        check.status === 'fail' ? 'bg-red-50/40 dark:bg-red-500/5' :
                        check.status === 'warn' ? 'bg-amber-50/40 dark:bg-amber-500/5' : ''
                      }`}>
                        <div className="w-7 h-7 rounded-lg bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#94A3B8] shrink-0 mt-0.5">
                          {CHECK_ICONS[check.id] ?? <FaSearch size={12} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            {statusIcon(check.status)}
                            <span className="font-semibold text-[#0F172A] dark:text-white text-sm">{check.label}</span>
                            <span className="ml-auto text-[10px] text-[#94A3B8] tabular-nums whitespace-nowrap">
                              {check.points}/{check.pointsMax} pts
                            </span>
                          </div>
                          <p className="text-[#334155] dark:text-[#94A3B8] text-xs leading-relaxed">{check.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* CTA */}
            <div
              className="rounded-3xl bg-gradient-to-br from-[#6366F1] to-indigo-700 p-8 text-center"
              data-aos="fade-up" data-aos-delay="200" data-aos-duration="600"
            >
              <HiSparkles className="text-white/60 mx-auto mb-3" size={24} />
              <h3 className="text-white font-extrabold text-xl font-serif mb-2">
                {result.score >= 80
                  ? 'Great score! Let\'s push it even higher.'
                  : `Your site scored ${result.score}/100 — I can fix that.`}
              </h3>
              <p className="text-white/75 text-sm mb-6 max-w-md mx-auto">
                {fails > 0
                  ? `You have ${fails} critical issue${fails > 1 ? 's' : ''} and ${warns} warning${warns > 1 ? 's' : ''} that are hurting your rankings. Book a free call and I'll walk you through exactly how to fix them.`
                  : `You're doing well — let's discuss a strategy to take you to the top 3 results for your target keywords.`}
              </p>
              <button
                onClick={openBooking}
                className="bg-white text-[#6366F1] rounded-full px-8 py-3.5 font-bold hover:scale-105 hover:shadow-xl transition-all duration-300"
              >
                Book a Free Fix Consultation →
              </button>
              <p className="text-white/50 text-xs mt-3">No commitment · 20-minute call · Instant value</p>
            </div>

            {/* Audit again */}
            <div className="text-center">
              <button
                onClick={() => { setResult(null); setUrl(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="text-[#6366F1] text-sm font-semibold hover:underline"
              >
                ← Audit a different URL
              </button>
            </div>

          </div>
        )}
      </div>
    </section>
  );
}
