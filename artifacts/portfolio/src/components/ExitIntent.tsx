import { useState, useEffect, useRef } from 'react';
import { HiX } from 'react-icons/hi';
import { FaSearch, FaChartLine, FaFileAlt } from 'react-icons/fa';

const SESSION_KEY = 'exit_intent_shown';

export default function ExitIntent() {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const triggered = useRef(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) return;

    const handleMouseLeave = (e: MouseEvent) => {
      if (triggered.current) return;
      if (e.clientY <= 10) {
        triggered.current = true;
        sessionStorage.setItem(SESSION_KEY, '1');
        setOpen(true);
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, []);

  const close = () => {
    setLeaving(true);
    setTimeout(() => { setOpen(false); setLeaving(false); }, 350);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm transition-opacity duration-350 ${leaving ? 'opacity-0' : 'opacity-100'}`}
        onClick={close}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Free SEO audit offer"
        data-testid="modal-exit-intent"
        className={`fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none`}
      >
        <div
          className={`relative w-full max-w-lg bg-white dark:bg-[#1E293B] rounded-3xl shadow-2xl overflow-hidden pointer-events-auto transition-all duration-350 ${
            leaving ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
          }`}
        >
          {/* Gradient header */}
          <div className="relative bg-gradient-to-br from-[#6366F1] to-purple-600 px-8 pt-8 pb-10 text-white overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute -top-8 -right-8 w-40 h-40 bg-white/10 rounded-full" />
            <div className="absolute -bottom-12 -left-6 w-32 h-32 bg-white/10 rounded-full" />

            <button
              onClick={close}
              className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors p-1.5 rounded-xl hover:bg-white/10"
              aria-label="Close"
              data-testid="button-exit-intent-close"
            >
              <HiX size={18} />
            </button>

            <div className="relative z-10">
              <span className="inline-block bg-white/20 backdrop-blur-sm text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4">
                Wait — Don't Leave Yet!
              </span>
              <h2 className="font-serif text-3xl font-bold leading-tight mb-2">
                Get Your Free<br />SEO Audit Report
              </h2>
              <p className="text-white/80 text-sm leading-relaxed">
                A personalised audit covering your site's biggest ranking opportunities — completely free, no strings attached.
              </p>
            </div>
          </div>

          {/* What's included */}
          <div className="px-8 py-6">
            {!submitted ? (
              <>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#94A3B8] mb-4">
                  What you'll get
                </p>
                <ul className="space-y-3 mb-6">
                  {[
                    { icon: <FaSearch size={13} className="text-[#6366F1]" />, text: 'Full on-page SEO analysis of your top 5 pages' },
                    { icon: <FaChartLine size={13} className="text-[#6366F1]" />, text: "Keyword gap report \u2014 traffic you're missing out on" },
                    { icon: <FaFileAlt size={13} className="text-[#6366F1]" />, text: 'Actionable PDF report delivered within 48 hours' },
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-lg bg-[#6366F1]/10 dark:bg-[#6366F1]/20 flex items-center justify-center shrink-0 mt-0.5">
                        {item.icon}
                      </div>
                      <span className="text-[#334155] dark:text-[#94A3B8] text-sm leading-snug">{item.text}</span>
                    </li>
                  ))}
                </ul>

                <form onSubmit={handleSubmit} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 border border-[#E2E8F0] dark:border-[#334155] rounded-xl px-4 py-3 text-sm text-[#334155] dark:text-[#94A3B8] bg-white dark:bg-[#0F172A] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 placeholder:text-[#94A3B8] transition-all"
                    data-testid="input-exit-intent-email"
                  />
                  <button
                    type="submit"
                    className="bg-[#6366F1] hover:bg-indigo-700 text-white font-semibold text-sm px-5 py-3 rounded-xl transition-all duration-200 hover:scale-105 whitespace-nowrap"
                    data-testid="button-exit-intent-submit"
                  >
                    Get Audit
                  </button>
                </form>
                <p className="text-[#94A3B8] text-xs text-center mt-3">
                  No spam, ever. Unsubscribe anytime.
                </p>
              </>
            ) : (
              <div className="text-center py-6">
                <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎉</span>
                </div>
                <h3 className="font-bold text-[#0F172A] dark:text-white text-lg mb-1">You're on the list!</h3>
                <p className="text-[#334155] dark:text-[#94A3B8] text-sm">
                  Check your inbox within 48 hours — your free SEO audit report is on its way.
                </p>
                <button
                  onClick={close}
                  className="mt-5 bg-[#6366F1] hover:bg-indigo-700 text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-all duration-200"
                >
                  Back to Site
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
