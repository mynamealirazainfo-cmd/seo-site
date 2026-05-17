import { useState } from 'react';
import { HiSparkles } from 'react-icons/hi';
import {
  FaEnvelope, FaCheckCircle, FaArrowRight,
  FaChartLine, FaFileAlt, FaSearch, FaGift,
} from 'react-icons/fa';

const perks = [
  { icon: <FaChartLine size={14} />,  text: 'Weekly SEO tactics that move rankings' },
  { icon: <FaFileAlt   size={14} />,  text: 'Real content teardowns & write-up guides' },
  { icon: <FaSearch    size={14} />,  text: 'Trending keyword reports before they peak' },
  { icon: <FaGift      size={14} />,  text: 'Free audit templates & content briefs' },
];

const socialProof = [
  { initials: 'JW', name: 'James W.',   role: 'SaaS Founder'      },
  { initials: 'PM', name: 'Priya M.',   role: 'E-Commerce CEO'    },
  { initials: 'SC', name: 'Dr. Chen',   role: 'Clinic Director'   },
  { initials: 'AK', name: 'Alex K.',    role: 'Marketing Lead'    },
  { initials: 'RB', name: 'Rachel B.',  role: 'Content Strategist' },
];

export default function Newsletter() {
  const [email,     setEmail]     = useState('');
  const [firstName, setFirstName] = useState('');
  const [state,     setState]     = useState<'idle' | 'loading' | 'success' | 'already' | 'error'>('idle');
  const [errMsg,    setErrMsg]    = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setState('loading');
    setErrMsg('');

    try {
      const res  = await fetch('/api/newsletter/subscribe', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email: email.trim(), firstName: firstName.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong');
      setState(data.alreadySubscribed ? 'already' : 'success');
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Something went wrong');
      setState('error');
    }
  };

  const inputCls = 'w-full bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] rounded-xl px-4 py-3 text-sm text-[#334155] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 transition-all';

  return (
    <section id="newsletter" className="py-24 bg-[#F8FAFC] dark:bg-[#1E293B] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6">

        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* ── Left: pitch ── */}
          <div data-aos="fade-right" data-aos-duration="700">
            <div className="inline-flex items-center gap-2 bg-[#6366F1]/10 text-[#6366F1] rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest mb-5">
              <HiSparkles size={13} />
              Free Newsletter
            </div>

            <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#0F172A] dark:text-white leading-tight mb-4">
              SEO Tips That<br />
              <span className="text-[#6366F1]">Actually Work.</span>
            </h2>
            <p className="text-[#334155] dark:text-[#94A3B8] leading-relaxed mb-8 text-base">
              Join 2,400+ marketers, founders, and content teams who get
              actionable SEO and content strategies every week — no fluff, no
              gatekeeping, just tactics that move rankings.
            </p>

            {/* Perks */}
            <ul className="space-y-3 mb-10">
              {perks.map((p, i) => (
                <li key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#6366F1]/10 dark:bg-[#6366F1]/20 flex items-center justify-center text-[#6366F1] shrink-0">
                    {p.icon}
                  </div>
                  <span className="text-[#334155] dark:text-[#94A3B8] text-sm">{p.text}</span>
                </li>
              ))}
            </ul>

            {/* Subscriber avatars */}
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {socialProof.map(s => (
                  <div
                    key={s.initials}
                    title={`${s.name} — ${s.role}`}
                    className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6366F1] to-indigo-400 border-2 border-white dark:border-[#1E293B] flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                  >
                    {s.initials}
                  </div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 mb-0.5">
                  {'★★★★★'.split('').map((_, i) => (
                    <span key={i} className="text-yellow-400 text-xs">★</span>
                  ))}
                </div>
                <p className="text-[#94A3B8] text-xs">
                  <span className="font-semibold text-[#334155] dark:text-white">2,400+</span> subscribers · free forever
                </p>
              </div>
            </div>
          </div>

          {/* ── Right: form card ── */}
          <div data-aos="fade-left" data-aos-delay="100" data-aos-duration="700">
            <div className="bg-white dark:bg-[#0F172A] rounded-3xl border border-[#E2E8F0] dark:border-[#334155] shadow-xl p-8">

              {/* ── Success ── */}
              {state === 'success' && (
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
                    <FaCheckCircle className="text-emerald-500" size={36} />
                  </div>
                  <h3 className="font-extrabold text-[#0F172A] dark:text-white text-xl font-serif mb-2">
                    You're in! 🎉
                  </h3>
                  <p className="text-[#334155] dark:text-[#94A3B8] text-sm mb-1">
                    Welcome to the list, {firstName || 'friend'}!
                  </p>
                  <p className="text-[#94A3B8] text-xs mb-6">
                    Check your inbox — a welcome email is on its way with your free SEO checklist.
                  </p>
                  <div className="bg-[#F8FAFC] dark:bg-[#1E293B] rounded-2xl p-4 text-left border border-[#E2E8F0] dark:border-[#334155]">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#94A3B8] mb-2">While you wait, grab these:</p>
                    {[
                      'Check my free SEO Audit Tool above ↑',
                      'Read the latest blog posts →',
                      'Book a free strategy call',
                    ].map((t, i) => (
                      <div key={i} className="flex items-center gap-2 py-1.5">
                        <FaArrowRight className="text-[#6366F1]" size={10} />
                        <span className="text-[#334155] dark:text-[#94A3B8] text-xs">{t}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Already subscribed ── */}
              {state === 'already' && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-indigo-100 dark:bg-[#6366F1]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaEnvelope className="text-[#6366F1]" size={28} />
                  </div>
                  <h3 className="font-bold text-[#0F172A] dark:text-white text-lg mb-2">Already subscribed!</h3>
                  <p className="text-[#334155] dark:text-[#94A3B8] text-sm">
                    <strong>{email}</strong> is already on the list. Check your inbox for past issues.
                  </p>
                  <button
                    onClick={() => { setState('idle'); setEmail(''); setFirstName(''); }}
                    className="mt-5 text-[#6366F1] text-sm font-semibold hover:underline"
                  >
                    Use a different email →
                  </button>
                </div>
              )}

              {/* ── Form ── */}
              {(state === 'idle' || state === 'loading' || state === 'error') && (
                <>
                  <div className="flex items-center gap-2 mb-6">
                    <FaEnvelope className="text-[#6366F1]" size={16} />
                    <h3 className="font-bold text-[#0F172A] dark:text-white text-base">
                      Join the newsletter
                    </h3>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-1.5" htmlFor="nl-firstname">
                        First Name <span className="text-[#94A3B8] font-normal normal-case tracking-normal">(optional)</span>
                      </label>
                      <input
                        id="nl-firstname"
                        type="text"
                        value={firstName}
                        onChange={e => setFirstName(e.target.value)}
                        placeholder="Your first name"
                        className={inputCls}
                        disabled={state === 'loading'}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-1.5" htmlFor="nl-email">
                        Email Address <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="nl-email"
                        type="email"
                        required
                        value={email}
                        onChange={e => { setEmail(e.target.value); if (state === 'error') setState('idle'); }}
                        placeholder="you@example.com"
                        className={inputCls}
                        disabled={state === 'loading'}
                      />
                    </div>

                    {state === 'error' && (
                      <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3 text-red-600 dark:text-red-400 text-sm">
                        {errMsg}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={state === 'loading' || !email.trim()}
                      className="w-full bg-[#6366F1] text-white rounded-xl py-4 font-bold hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900/30 hover:scale-[1.01] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-2"
                    >
                      {state === 'loading' ? (
                        <>
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                          </svg>
                          Subscribing…
                        </>
                      ) : (
                        <>
                          Subscribe — It's Free
                          <FaArrowRight size={12} />
                        </>
                      )}
                    </button>

                    <p className="text-center text-[#94A3B8] text-xs">
                      🔒 No spam, ever. Unsubscribe with one click at any time.
                    </p>
                  </form>

                  {/* Mini social proof inside card */}
                  <div className="mt-6 pt-5 border-t border-[#E2E8F0] dark:border-[#334155]">
                    <div className="grid grid-cols-3 gap-3 text-center">
                      {[
                        { v: '2,400+',  l: 'Subscribers' },
                        { v: 'Weekly',  l: 'Cadence'     },
                        { v: '4.9★',   l: 'Avg Rating'  },
                      ].map(s => (
                        <div key={s.l}>
                          <div className="font-bold text-[#0F172A] dark:text-white text-sm">{s.v}</div>
                          <div className="text-[#94A3B8] text-[10px] uppercase tracking-wide">{s.l}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Recent issue preview */}
            <div
              className="mt-4 bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-4 flex items-start gap-3"
              data-aos="fade-up" data-aos-delay="200" data-aos-duration="600"
            >
              <div className="w-10 h-10 rounded-xl bg-[#6366F1]/10 dark:bg-[#6366F1]/20 flex items-center justify-center text-[#6366F1] shrink-0">
                <FaEnvelope size={14} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-0.5">Latest Issue</p>
                <p className="text-[#0F172A] dark:text-white text-sm font-semibold leading-snug">
                  "Why 73% of blog posts never get a single click — and how to fix yours"
                </p>
                <p className="text-[#94A3B8] text-xs mt-1">Published this week · 4 min read · 2,400 readers</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
