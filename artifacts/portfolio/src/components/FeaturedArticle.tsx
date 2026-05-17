import { useState, useEffect } from 'react';
import { HiX, HiBookOpen, HiClock } from 'react-icons/hi';

const SESSION_KEY = 'featured_article_dismissed';

const featured = {
  category: 'SEO',
  title: '10 On-Page SEO Techniques That Still Work in 2025',
  readTime: '5 min read',
  gradient: 'from-indigo-400 to-purple-500',
  link: '#blog',
};

export default function FeaturedArticle() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) return;
    const timer = setTimeout(() => setVisible(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setLeaving(true);
    setTimeout(() => {
      sessionStorage.setItem(SESSION_KEY, '1');
      setVisible(false);
      setLeaving(false);
    }, 350);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed bottom-28 left-6 z-40 w-72 transition-all duration-350 ${
        leaving
          ? 'opacity-0 -translate-x-4'
          : 'opacity-100 translate-x-0'
      }`}
      role="complementary"
      aria-label="Featured article"
      data-testid="card-featured-article"
    >
      <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl shadow-2xl overflow-hidden">
        {/* Gradient header strip */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${featured.gradient}`} />

        <div className="p-4">
          {/* Top row */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5 text-[#6366F1]">
              <HiBookOpen size={13} />
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#6366F1]">
                Featured Read
              </span>
            </div>
            <button
              onClick={dismiss}
              className="text-[#94A3B8] hover:text-[#334155] dark:hover:text-white transition-colors rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-white/10 p-0.5"
              aria-label="Dismiss"
              data-testid="button-featured-dismiss"
            >
              <HiX size={14} />
            </button>
          </div>

          {/* Category badge */}
          <span className="inline-block bg-[#6366F1]/10 dark:bg-[#6366F1]/20 text-[#6366F1] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2">
            {featured.category}
          </span>

          {/* Title */}
          <p className="text-[#0F172A] dark:text-white text-sm font-bold leading-snug mb-3">
            {featured.title}
          </p>

          {/* Meta row */}
          <div className="flex items-center gap-1 text-[#94A3B8] text-xs mb-4">
            <HiClock size={11} />
            <span>{featured.readTime}</span>
          </div>

          {/* CTA */}
          <a
            href={featured.link}
            onClick={dismiss}
            className="flex items-center justify-center gap-2 w-full bg-[#6366F1] hover:bg-indigo-700 text-white text-xs font-semibold py-2.5 rounded-xl transition-all duration-200 hover:scale-[1.02]"
            data-testid="link-featured-read"
          >
            Read Article →
          </a>
        </div>
      </div>
    </div>
  );
}
