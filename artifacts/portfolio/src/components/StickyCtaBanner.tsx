import { useState, useEffect } from 'react';
import { HiX } from 'react-icons/hi';

export default function StickyCtaBanner() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed) return;
    const services = document.getElementById('services');
    if (!services) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
          setVisible(true);
        } else {
          setVisible(false);
        }
      },
      { threshold: 0 }
    );

    observer.observe(services);
    return () => observer.disconnect();
  }, [dismissed]);

  const scrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (dismissed) return null;

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 transition-all duration-500 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'
      }`}
      data-testid="banner-sticky-cta"
    >
      <div className="bg-[#6366F1] text-white">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-60" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
            </span>
            <p className="text-sm font-medium truncate">
              <span className="font-semibold">Ready to grow your traffic?</span>
              <span className="hidden sm:inline text-white/80"> — I&apos;m currently taking on new projects.</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={scrollToContact}
              className="bg-white text-[#6366F1] rounded-full px-5 py-1.5 text-sm font-semibold hover:bg-indigo-50 hover:scale-105 transition-all duration-200"
              data-testid="button-sticky-cta"
            >
              Let&apos;s Talk
            </button>
            <button
              onClick={() => setDismissed(true)}
              className="text-white/70 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10"
              aria-label="Dismiss banner"
              data-testid="button-dismiss-banner"
            >
              <HiX size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
