import { useState, useEffect } from 'react';
import { HiX } from 'react-icons/hi';
import { FaCalendarAlt } from 'react-icons/fa';
import { useSiteContent } from '../context/SiteContentContext';

export default function ScheduleCall() {
  const { content } = useSiteContent();
  const CALENDLY_URL = content.global.calendlyUrl;

  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      {/* Floating trigger button */}
      <div
        className={`fixed right-0 top-1/2 -translate-y-1/2 z-40 transition-all duration-500 ${visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
          }`}
      >
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 bg-[#6366F1] text-white pl-4 pr-3 py-3 rounded-l-2xl shadow-xl hover:bg-indigo-700 hover:pr-4 transition-all duration-300 group"
          aria-label="Schedule a call"
          data-testid="button-schedule-call"
        >
          <FaCalendarAlt size={15} className="shrink-0" />
          <span className="text-sm font-semibold whitespace-nowrap max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300">
            Schedule a Call
          </span>
        </button>
      </div>

      {/* Modal backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />

          <div className="relative bg-white dark:bg-[#1E293B] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] dark:border-[#334155]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#6366F1]/10 flex items-center justify-center">
                  <FaCalendarAlt className="text-[#6366F1]" size={15} />
                </div>
                <div>
                  <h3 className="font-bold text-[#0F172A] dark:text-white text-base leading-tight">
                    Schedule a Free Call
                  </h3>
                  <p className="text-xs text-[#94A3B8]">30 minutes · No commitment</p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-[#94A3B8] hover:text-[#334155] dark:hover:text-white transition-colors p-1.5 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-white/10"
                aria-label="Close modal"
                data-testid="button-close-schedule-modal"
              >
                <HiX size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              <p className="text-[#334155] dark:text-[#94A3B8] text-sm leading-relaxed mb-6">
                Pick a time that works for you and let&apos;s talk about how I can help grow your organic
                traffic and create content that converts.
              </p>

              {/* What to expect */}
              <div className="space-y-3 mb-6">
                {[
                  { emoji: '🎯', text: 'Quick audit of your current SEO situation' },
                  { emoji: '📈', text: 'A growth roadmap tailored to your goals' },
                  { emoji: '💬', text: 'Honest advice — no sales pressure' },
                ].map((item) => (
                  <div key={item.text} className="flex items-start gap-3">
                    <span className="text-base leading-none mt-0.5">{item.emoji}</span>
                    <p className="text-sm text-[#334155] dark:text-[#94A3B8]">{item.text}</p>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <a
                href={CALENDLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-[#6366F1] text-white rounded-full py-3.5 font-semibold hover:bg-indigo-700 hover:scale-[1.02] transition-all duration-300"
                data-testid="link-open-calendly"
              >
                <FaCalendarAlt size={14} />
                Book My Free Strategy Call
              </a>

              <p className="text-center text-xs text-[#94A3B8] mt-3">
                Powered by Calendly · Replace the URL with your own link
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
