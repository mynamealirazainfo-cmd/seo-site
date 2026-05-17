import { useRef } from 'react';
import { useCountUp } from '../hooks/useCountUp';
import { FaArrowUp, FaArrowDown, FaChartLine, FaSearch, FaLink, FaUsers } from 'react-icons/fa';

const metrics = [
  {
    label: 'Organic Traffic',
    icon: <FaChartLine size={14} />,
    before: { value: 800,   suffix: '/mo',  bad: true  },
    after:  { value: 32000, suffix: '/mo',  bad: false },
    lift: '+3,900%',
  },
  {
    label: 'Keyword Rankings',
    icon: <FaSearch size={14} />,
    before: { value: 12,  suffix: ' keywords', bad: true  },
    after:  { value: 480, suffix: ' keywords', bad: false },
    lift: '+3,900%',
  },
  {
    label: 'Backlinks Earned',
    icon: <FaLink size={14} />,
    before: { value: 24,   suffix: ' links', bad: true  },
    after:  { value: 1200, suffix: ' links', bad: false },
    lift: '+4,900%',
  },
  {
    label: 'Lead Conversions',
    icon: <FaUsers size={14} />,
    before: { value: 6,   suffix: '/mo', bad: true  },
    after:  { value: 94,  suffix: '/mo', bad: false },
    lift: '+1,467%',
  },
];

function AnimatedNumber({ target, suffix, triggerRef }: { target: number; suffix: string; triggerRef: React.RefObject<HTMLElement | null> }) {
  const { count, ref } = useCountUp({ target, duration: 1800 });

  return (
    <span
      ref={(el) => {
        (ref as React.MutableRefObject<HTMLElement | null>).current = triggerRef.current;
        void el;
      }}
      className="tabular-nums"
    >
      {count.toLocaleString()}{suffix}
    </span>
  );
}

export default function ResultsTimeline() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  const trafficBefore   = useCountUp({ target: 800,   duration: 1200 });
  const trafficAfter    = useCountUp({ target: 32000, duration: 1800 });
  const rankBefore      = useCountUp({ target: 12,    duration: 1000 });
  const rankAfter       = useCountUp({ target: 480,   duration: 1800 });
  const linkBefore      = useCountUp({ target: 24,    duration: 1000 });
  const linkAfter       = useCountUp({ target: 1200,  duration: 1800 });
  const leadBefore      = useCountUp({ target: 6,     duration: 900  });
  const leadAfter       = useCountUp({ target: 94,    duration: 1600 });

  const allRefs = [
    trafficBefore.ref, trafficAfter.ref,
    rankBefore.ref, rankAfter.ref,
    linkBefore.ref, linkAfter.ref,
    leadBefore.ref, leadAfter.ref,
  ];

  const setTriggerRef = (el: HTMLElement | null) => {
    trigger.current = el;
    allRefs.forEach(r => { (r as React.MutableRefObject<HTMLElement | null>).current = el; });
  };

  const beforeCounts = [trafficBefore, rankBefore, linkBefore, leadBefore];
  const afterCounts  = [trafficAfter,  rankAfter,  linkAfter,  leadAfter ];
  const suffixes = ['/mo', ' keywords', ' links', '/mo'];

  return (
    <section
      ref={sectionRef}
      className="py-24 bg-white dark:bg-[#0F172A] transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto px-6">

        {/* Heading */}
        <div className="text-center mb-14" data-aos="fade-up" data-aos-duration="700">
          <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">
            Real Client Results
          </p>
          <h2 className="font-serif text-4xl font-bold text-[#0F172A] dark:text-white mb-4">
            Before &amp; After Working With Me
          </h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto text-sm leading-relaxed">
            Here's what a typical 6-month engagement looks like. Numbers are averaged across client projects in the SaaS and e-commerce verticals.
          </p>
        </div>

        {/* Before / After card */}
        <div
          ref={setTriggerRef}
          className="relative rounded-3xl overflow-hidden border border-[#E2E8F0] dark:border-[#334155] shadow-xl"
          data-aos="fade-up"
          data-aos-delay="100"
          data-aos-duration="700"
        >
          {/* Column headers */}
          <div className="grid grid-cols-2">
            <div className="bg-[#F8FAFC] dark:bg-[#1E293B] px-6 py-4 flex items-center gap-2 border-b border-r border-[#E2E8F0] dark:border-[#334155]">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400 shrink-0" />
              <span className="font-bold text-[#0F172A] dark:text-white text-sm uppercase tracking-wider">Before</span>
              <span className="text-[#94A3B8] text-xs ml-1">(month 0)</span>
            </div>
            <div className="bg-[#6366F1] px-6 py-4 flex items-center gap-2 border-b border-[#E2E8F0] dark:border-[#334155]">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-300 shrink-0" />
              <span className="font-bold text-white text-sm uppercase tracking-wider">After</span>
              <span className="text-white/70 text-xs ml-1">(month 6)</span>
            </div>
          </div>

          {/* Metric rows */}
          {metrics.map((m, i) => (
            <div key={m.label} className="grid grid-cols-2 border-b border-[#E2E8F0] dark:border-[#334155] last:border-0">
              {/* Before */}
              <div className="bg-white dark:bg-[#0F172A] px-6 py-5 border-r border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] dark:bg-[#1E293B] flex items-center justify-center text-[#94A3B8]">
                    {m.icon}
                  </div>
                  <span className="text-[#94A3B8] text-sm font-medium">{m.label}</span>
                </div>
                <div className="flex items-center gap-1.5 text-red-500 dark:text-red-400">
                  <FaArrowDown size={11} />
                  <span className="font-bold text-lg tabular-nums">
                    {beforeCounts[i].count.toLocaleString()}{suffixes[i]}
                  </span>
                </div>
              </div>

              {/* After */}
              <div className="bg-indigo-50 dark:bg-[#6366F1]/10 px-6 py-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-full px-3 py-1 text-xs font-bold">
                  <FaArrowUp size={9} />
                  {m.lift}
                </div>
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <FaArrowUp size={11} />
                  <span className="font-bold text-lg tabular-nums">
                    {afterCounts[i].count.toLocaleString()}{suffixes[i]}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {/* Footer CTA strip */}
          <div className="grid grid-cols-2">
            <div className="bg-[#F8FAFC] dark:bg-[#1E293B] px-6 py-4 text-xs text-[#94A3B8] border-r border-[#E2E8F0] dark:border-[#334155]">
              Typical starting point for new clients
            </div>
            <div className="bg-[#6366F1]/90 dark:bg-[#6366F1]/80 px-6 py-4 flex items-center justify-between">
              <span className="text-white text-xs font-medium">Results in as little as 90 days</span>
              <button
                onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-white text-[#6366F1] text-xs font-bold px-4 py-1.5 rounded-full hover:scale-105 transition-all duration-200 whitespace-nowrap"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="text-center text-[#94A3B8] text-xs mt-5">
          * Results vary by industry, competition level, and project scope. These figures represent averaged outcomes across multiple client engagements.
        </p>
      </div>
    </section>
  );
}
