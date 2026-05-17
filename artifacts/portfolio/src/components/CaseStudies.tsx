import React, { useCallback, useEffect, useState, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { caseStudies, type CaseStudy, type AnimatedMetric } from '../data/caseStudies';
import { FaChevronLeft, FaChevronRight, FaCheckCircle, FaArrowRight } from 'react-icons/fa';
import { useCountUp } from '../hooks/useCountUp';
import { AreaChart, Area, XAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

function AnimatedNumber({ metric, triggerRef }: { metric: AnimatedMetric; triggerRef: React.RefObject<HTMLElement | null> }) {
  const { count, ref } = useCountUp({ target: metric.value, duration: 2000 });

  const displayValue = metric.decimals
    ? count.toFixed(metric.decimals)
    : Math.floor(count).toLocaleString();

  return (
    <span
      ref={(el) => {
        (ref as React.MutableRefObject<HTMLElement | null>).current = triggerRef.current;
        void el;
      }}
      className="tabular-nums font-bold"
    >
      {metric.prefix}{displayValue}{metric.suffix}
    </span>
  );
}

function CaseStudyCard({ cs }: { cs: CaseStudy }) {
  const cardRef = useRef<HTMLDivElement>(null);

  return (
    <div className="embla__slide flex-[0_0_100%] md:flex-[0_0_80%] lg:flex-[0_0_70%] px-3 h-full">
      <div
        ref={cardRef}
        className="group relative h-full flex flex-col bg-white dark:bg-[#1E293B] rounded-3xl overflow-hidden border border-[#E2E8F0] dark:border-[#334155] shadow-xl hover:shadow-2xl transition-all duration-300"
      >
        <div className={`h-2 w-full bg-gradient-to-r ${cs.gradient}`} />

        <div className="p-6 md:p-8 flex-1 flex flex-col xl:flex-row gap-8">
          <div className="flex-1 flex flex-col">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-bold text-[#0F172A] dark:text-white mb-1">{cs.company}</h3>
                <p className="text-sm font-medium text-[#6366F1]">{cs.industry}</p>
              </div>
              <div className="px-4 py-1.5 rounded-full text-xs font-bold text-[#6366F1] dark:text-[#818CF8] bg-indigo-50 dark:bg-indigo-500/10">
                {cs.timeline}
              </div>
            </div>

            <p className="text-[#64748B] dark:text-[#94A3B8] text-sm leading-relaxed mb-6">
              {cs.description}
            </p>

            <div className="mb-6 bg-slate-50 dark:bg-[#0F172A] p-4 rounded-xl border border-slate-100 dark:border-[#334155]">
              <div className="flex flex-col gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Before</span>
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{cs.beforeAfter.before}</p>
                </div>
                <div className="flex items-center gap-2 text-[#6366F1]">
                  <FaArrowRight size={12} />
                  <span className="text-xs font-bold">{cs.beforeAfter.metric}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">After</span>
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{cs.beforeAfter.after}</p>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-3">Key Services</h4>
              <div className="flex flex-wrap gap-2">
                {cs.services.map((service, idx) => (
                  <span key={idx} className="flex items-center gap-1.5 text-[11px] font-bold text-[#475569] dark:text-[#CBD5E1] bg-[#F1F5F9] dark:bg-[#0F172A] px-3 py-1.5 rounded-md border border-[#E2E8F0] dark:border-[#334155]">
                    <FaCheckCircle className="text-emerald-500" size={10} />
                    {service}
                  </span>
                ))}
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-4 mt-auto border-[#E2E8F0] dark:border-[#334155] pt-2">
              {cs.metrics.map((m, idx) => (
                <div key={idx} className="bg-[#F8FAFC] dark:bg-[#0F172A] p-4 rounded-xl flex flex-col items-center justify-center text-center group-hover:scale-[1.02] transition-transform duration-300 shadow-sm border border-[#F1F5F9] dark:border-transparent">
                  <div className={`text-2xl font-black mb-1.5 ${m.prefix === '-' ? 'text-[#0F172A] dark:text-white' : 'text-[#6366F1] dark:text-[#818CF8]'}`}>
                    <AnimatedNumber metric={m} triggerRef={cardRef} />
                  </div>
                  <div className="text-[10px] uppercase font-bold tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col pt-8 xl:pt-0 border-t xl:border-t-0 xl:border-l border-[#E2E8F0] dark:border-[#334155] xl:pl-8">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-6">Traffic Growth Timeline</h4>
            <div className="flex-1 min-h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cs.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`colorTraffic-${cs.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} dy={10} />
                  <RechartsTooltip
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#6366F1', fontWeight: 'bold' }}
                    labelStyle={{ color: '#0F172A', fontWeight: 'bold', marginBottom: '4px' }}
                  />
                  <Area type="monotone" dataKey="traffic" stroke="#6366F1" strokeWidth={3} fillOpacity={1} fill={`url(#colorTraffic-${cs.id})`} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CaseStudies() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start', slidesToScroll: 1 });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi && emblaApi.scrollTo(index), [emblaApi]);

  const onInit = useCallback((api: any) => {
    setScrollSnaps(api.scrollSnapList());
  }, []);

  const onSelect = useCallback((api: any) => {
    setSelectedIndex(api.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    onInit(emblaApi);
    onSelect(emblaApi);
    emblaApi.on('reInit', onInit);
    emblaApi.on('reInit', onSelect);
    emblaApi.on('select', onSelect);
  }, [emblaApi, onInit, onSelect]);

  // Autoplay
  useEffect(() => {
    if (!emblaApi) return;
    const interval = setInterval(() => {
      emblaApi.scrollNext();
    }, 5000);
    return () => clearInterval(interval);
  }, [emblaApi]);

  return (
    <section className="py-24 bg-[#F8FAFC] dark:bg-[#0F172A] transition-colors duration-300 overflow-hidden" id="results">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16" data-aos="fade-up">
          <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">
            Case Studies
          </p>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#0F172A] dark:text-white mb-6 leading-tight">
            Real Clients. Real Numbers. <br className="hidden md:block" /> Real Growth.
          </h2>
          <p className="text-[#64748B] dark:text-[#94A3B8] max-w-2xl mx-auto text-lg">
            An inside look at how we scale brands using proven data-driven strategies. No fluff, just measurable business outcomes.
          </p>
        </div>

        <div className="relative" data-aos="fade-up" data-aos-delay="100">
          <div className="overflow-hidden -mx-3 px-3 py-4" ref={emblaRef}>
            <div className="flex touch-pan-y">
              {caseStudies.map((cs) => (
                <CaseStudyCard key={cs.id} cs={cs} />
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-10">
            {/* Dots */}
            <div className="flex items-center gap-3">
              {scrollSnaps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => scrollTo(index)}
                  className={`transition-all duration-300 rounded-full ${index === selectedIndex
                    ? 'w-8 h-2.5 bg-[#6366F1]'
                    : 'w-2.5 h-2.5 bg-[#CBD5E1] dark:bg-[#334155] hover:bg-[#94A3B8]'
                    }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>

            {/* Arrows */}
            <div className="flex items-center gap-3">
              <button
                onClick={scrollPrev}
                className="w-12 h-12 rounded-full border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#6366F1] hover:border-[#6366F1] dark:hover:text-white transition-all shadow-sm group"
                aria-label="Previous slide"
              >
                <FaChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
              </button>
              <button
                onClick={scrollNext}
                className="w-12 h-12 rounded-full border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#6366F1] hover:border-[#6366F1] dark:hover:text-white transition-all shadow-sm group"
                aria-label="Next slide"
              >
                <FaChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
