import { useEffect, useRef } from 'react';
import { HiX } from 'react-icons/hi';
import { FaCalendarAlt, FaVideo, FaClock, FaCheckCircle } from 'react-icons/fa';
import { useBooking } from '../context/BookingContext';
import { useSiteContent } from '../context/SiteContentContext';

const profilePhoto = '/avatar_icon.jpg';

/**
 * Replace this with your actual Calendly scheduling URL.
 * Format: https://calendly.com/YOUR_USERNAME/YOUR_EVENT_TYPE
 * Example: https://calendly.com/ali-raza/discovery-call
 */
const CALENDLY_URL = 'https://calendly.com/ali-raza/discovery-call';

const PERKS = [
  { icon: <FaClock className="text-[#6366F1]" size={14} />, text: '20 minutes — free, no commitment' },
  { icon: <FaVideo className="text-[#6366F1]" size={14} />, text: 'Google Meet or Zoom — your choice' },
  { icon: <FaCalendarAlt className="text-[#6366F1]" size={14} />, text: 'Available Mon – Fri, 9 AM – 6 PM' },
  { icon: <FaCheckCircle className="text-[#6366F1]" size={14} />, text: 'Instant confirmation sent to your email' },
];

declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (opts: { url: string; parentElement: HTMLElement }) => void;
    };
  }
}

export default function BookingModal() {
  const { content } = useSiteContent();
  const { isOpen, close } = useBooking();
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);
  const initialised = useRef(false);

  /* Lock body scroll while open */
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      initialised.current = false;
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  /* Load Calendly script once and initialise the inline widget */
  useEffect(() => {
    if (!isOpen || !containerRef.current || initialised.current) return;
    initialised.current = true;

    const init = () => {
      if (containerRef.current && window.Calendly) {
        window.Calendly.initInlineWidget({
          url: content.global.calendlyUrl,
          parentElement: containerRef.current,
        });
      }
    };

    if (window.Calendly) {
      init();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://assets.calendly.com/assets/external/widget.js';
    script.async = true;
    script.onload = init;
    document.head.appendChild(script);
    scriptRef.current = script;
  }, [isOpen]);

  /* Close on Escape */
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, close]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Book a discovery call"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={close}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-5xl max-h-[90vh] bg-white dark:bg-[#0F172A] rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row">

        {/* ── Left: info ── */}
        <div className="lg:w-72 shrink-0 bg-gradient-to-br from-[#6366F1] to-indigo-700 p-8 flex flex-col justify-between">
          <div>
            {/* Avatar placeholder */}
            <div className="w-20 h-20 md:w-28 md:h-28 rounded-2xl overflow-hidden bg-[#6366F1] shadow-lg shrink-0 dark:opacity-90">
              <img src={profilePhoto} alt="Ali Raza" className="w-full h-full object-cover" />
            </div>

            <h2 className="text-white font-extrabold text-2xl font-serif leading-snug mb-2">
              Book a Free<br />Discovery Call
            </h2>
            <p className="text-white/75 text-sm leading-relaxed mb-8">
              Let's spend 20 minutes figuring out exactly how I can grow your organic traffic
              and content pipeline.
            </p>

            <ul className="space-y-3">
              {PERKS.map((p, i) => (
                <li key={i} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                    {p.icon}
                  </div>
                  <span className="text-white/85 text-xs leading-snug">{p.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* What to expect */}
          <div className="mt-8 border-t border-white/20 pt-6">
            <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest mb-3">What we'll cover</p>
            <ul className="space-y-1.5">
              {[
                'Your current SEO & content situation',
                'Your top 3 growth goals for this year',
                'How I work & what a partnership looks like',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-white/40 mt-0.5">›</span>
                  <span className="text-white/75 text-xs">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── Right: Calendly widget ── */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Close button */}
          <div className="flex justify-end p-4 shrink-0">
            <button
              onClick={close}
              aria-label="Close booking modal"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/10 transition-all duration-200"
            >
              <HiX size={20} />
            </button>
          </div>

          {/* Calendly container */}
          <div
            ref={containerRef}
            className="flex-1 overflow-hidden"
            style={{ minHeight: 500 }}
          />

          {/* Placeholder shown before Calendly loads */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
            <div className="lg:ml-72 flex flex-col items-center gap-3 text-[#94A3B8]">
              <div className="w-10 h-10 border-2 border-[#6366F1]/30 border-t-[#6366F1] rounded-full animate-spin" />
              <p className="text-sm">Loading calendar…</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
