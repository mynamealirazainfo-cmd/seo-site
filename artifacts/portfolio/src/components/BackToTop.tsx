import { useState, useEffect } from 'react';
import { FaArrowUp } from 'react-icons/fa';

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
      setProgress(pct);
      setVisible(scrollTop > 300);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      data-testid="button-back-to-top"
      className={`fixed bottom-8 right-8 z-50 w-14 h-14 flex items-center justify-center transition-all duration-300 group ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-6 pointer-events-none'
      }`}
    >
      {/* Progress ring SVG */}
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        {/* Track */}
        <circle
          cx="28"
          cy="28"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="text-[#E2E8F0] dark:text-[#334155]"
        />
        {/* Fill */}
        <circle
          cx="28"
          cy="28"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          className="text-[#6366F1] transition-[stroke-dashoffset] duration-100"
        />
      </svg>

      {/* Inner button face */}
      <span className="relative z-10 w-9 h-9 rounded-full bg-[#6366F1] dark:bg-[#6366F1] flex items-center justify-center shadow-md group-hover:bg-indigo-700 group-hover:scale-110 transition-all duration-200">
        <FaArrowUp size={13} className="text-white" />
      </span>
    </button>
  );
}
