import { useState, useEffect } from 'react';
import { HiX } from 'react-icons/hi';

const STORAGE_KEY = 'cookie_consent';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const timer = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismiss = (choice: 'accepted' | 'declined') => {
    setLeaving(true);
    setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, choice);
      setVisible(false);
      setLeaving(false);
    }, 350);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4 transition-all duration-350 ${
        leaving ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
      }`}
      role="dialog"
      aria-label="Cookie consent"
      data-testid="banner-cookie-consent"
    >
      <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl shadow-2xl p-5">
        <div className="flex items-start gap-4">
          {/* Cookie icon */}
          <div className="w-10 h-10 rounded-xl bg-[#6366F1]/10 dark:bg-[#6366F1]/20 flex items-center justify-center shrink-0 mt-0.5">
            <span className="text-lg leading-none">🍪</span>
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-[#0F172A] dark:text-white text-sm mb-1">
              This site uses cookies
            </h3>
            <p className="text-[#94A3B8] text-xs leading-relaxed mb-4">
              I use cookies to analyse site traffic and improve your experience. No personal data
              is sold or shared with third parties.{' '}
              <a href="#" className="text-[#6366F1] hover:underline">
                Privacy Policy
              </a>
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => dismiss('accepted')}
                className="bg-[#6366F1] text-white rounded-full px-5 py-2 text-xs font-semibold hover:bg-indigo-700 hover:scale-105 transition-all duration-200"
                data-testid="button-cookie-accept"
              >
                Accept All
              </button>
              <button
                onClick={() => dismiss('declined')}
                className="border border-[#E2E8F0] dark:border-[#334155] text-[#334155] dark:text-[#94A3B8] rounded-full px-5 py-2 text-xs font-semibold hover:border-[#6366F1] hover:text-[#6366F1] transition-all duration-200"
                data-testid="button-cookie-decline"
              >
                Essential Only
              </button>
            </div>
          </div>

          <button
            onClick={() => dismiss('declined')}
            className="text-[#94A3B8] hover:text-[#334155] dark:hover:text-white transition-colors p-1 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-white/10 shrink-0"
            aria-label="Dismiss cookie banner"
            data-testid="button-cookie-dismiss"
          >
            <HiX size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
