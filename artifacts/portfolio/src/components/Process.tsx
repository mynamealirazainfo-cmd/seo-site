import { FaSearch, FaLightbulb, FaRocket, FaChartBar } from 'react-icons/fa';

const steps = [
  {
    number: '01',
    icon: <FaSearch size={20} />,
    title: 'Discovery',
    subtitle: 'Week 1–2',
    description:
      'We kick off with a deep-dive into your business, audience, and competitors. I audit your existing content, map keyword opportunities, and identify the gaps holding back your growth.',
    deliverables: ['SEO audit report', 'Competitor gap analysis', 'Keyword opportunity map'],
    color: 'from-violet-500 to-indigo-500',
    bg: 'bg-violet-50 dark:bg-violet-500/10',
    border: 'border-violet-200 dark:border-violet-500/20',
    text: 'text-violet-600 dark:text-violet-400',
  },
  {
    number: '02',
    icon: <FaLightbulb size={20} />,
    title: 'Strategy',
    subtitle: 'Week 2–3',
    description:
      'I build a data-driven content and SEO roadmap tailored to your goals. Every piece of content is mapped to a search intent and a funnel stage — nothing is published without a purpose.',
    deliverables: ['Content calendar (3 months)', 'On-page SEO blueprint', 'Link-building strategy'],
    color: 'from-sky-500 to-cyan-500',
    bg: 'bg-sky-50 dark:bg-sky-500/10',
    border: 'border-sky-200 dark:border-sky-500/20',
    text: 'text-sky-600 dark:text-sky-400',
  },
  {
    number: '03',
    icon: <FaRocket size={20} />,
    title: 'Execution',
    subtitle: 'Month 1–5',
    description:
      'Content gets written, optimised, and published on a consistent cadence. I handle everything from drafting to on-page SEO, internal linking, and meta data — you review and approve.',
    deliverables: ['SEO-optimised articles', 'On-page optimisations', 'Monthly progress check-ins'],
    color: 'from-rose-500 to-pink-500',
    bg: 'bg-rose-50 dark:bg-rose-500/10',
    border: 'border-rose-200 dark:border-rose-500/20',
    text: 'text-rose-600 dark:text-rose-400',
  },
  {
    number: '04',
    icon: <FaChartBar size={20} />,
    title: 'Reporting',
    subtitle: 'Ongoing',
    description:
      'Every month you receive a plain-English performance report covering rankings, traffic, conversions, and next steps. No vanity metrics — just the numbers that affect your bottom line.',
    deliverables: ['Monthly ranking report', 'Traffic & conversion data', 'Next-month priorities'],
    color: 'from-emerald-500 to-teal-500',
    bg: 'bg-emerald-50 dark:bg-emerald-500/10',
    border: 'border-emerald-200 dark:border-emerald-500/20',
    text: 'text-emerald-600 dark:text-emerald-400',
  },
];

export default function Process() {
  return (
    <section className="py-24 bg-[#F8FAFC] dark:bg-[#1E293B] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6">

        {/* Heading */}
        <div className="text-center mb-16" data-aos="fade-up" data-aos-duration="700">
          <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">
            How I Work
          </p>
          <h2 className="font-serif text-4xl font-bold text-[#0F172A] dark:text-white mb-4">
            My 4-Step Process
          </h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto text-sm leading-relaxed">
            Every engagement follows the same proven framework — structured enough to be reliable, flexible enough to fit your business.
          </p>
        </div>

        {/* Steps grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {steps.map((step, i) => (
            <div
              key={step.number}
              data-aos="fade-up"
              data-aos-delay={i * 100}
              data-aos-duration="700"
              className="relative bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-7 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group"
            >
              {/* Gradient orb */}
              <div className={`absolute -top-6 -right-6 w-28 h-28 rounded-full bg-gradient-to-br ${step.color} opacity-10 group-hover:opacity-20 transition-opacity duration-300`} />

              {/* Step number + icon row */}
              <div className="flex items-start justify-between mb-5 relative z-10">
                <div className={`w-12 h-12 rounded-xl ${step.bg} border ${step.border} flex items-center justify-center ${step.text}`}>
                  {step.icon}
                </div>
                <span className={`font-serif text-5xl font-extrabold ${step.text} opacity-20 leading-none`}>
                  {step.number}
                </span>
              </div>

              {/* Title + subtitle */}
              <div className="relative z-10 mb-3">
                <div className="flex items-baseline gap-2 mb-1">
                  <h3 className="font-serif text-xl font-bold text-[#0F172A] dark:text-white">
                    {step.title}
                  </h3>
                  <span className={`text-xs font-semibold ${step.text} ${step.bg} ${step.border} border rounded-full px-2 py-0.5`}>
                    {step.subtitle}
                  </span>
                </div>
                <p className="text-[#334155] dark:text-[#94A3B8] text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>

              {/* Deliverables */}
              <div className="relative z-10 mt-5 pt-4 border-t border-[#E2E8F0] dark:border-[#334155]">
                <p className="text-[10px] uppercase tracking-widest font-bold text-[#94A3B8] mb-2">
                  Deliverables
                </p>
                <ul className="space-y-1.5">
                  {step.deliverables.map((d) => (
                    <li key={d} className="flex items-center gap-2 text-sm text-[#334155] dark:text-[#94A3B8]">
                      <span className={`w-1.5 h-1.5 rounded-full bg-gradient-to-br ${step.color} shrink-0`} />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Connector line + CTA */}
        <div className="mt-12 text-center" data-aos="fade-up" data-aos-delay="400" data-aos-duration="700">
          <p className="text-[#94A3B8] text-sm mb-5">
            Ready to start? Most projects kick off within <span className="text-[#6366F1] font-semibold">5 business days</span> of signing.
          </p>
          <button
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-[#6366F1] hover:bg-indigo-700 text-white font-semibold px-8 py-3.5 rounded-full hover:scale-105 transition-all duration-300"
          >
            Start the Conversation →
          </button>
        </div>
      </div>
    </section>
  );
}
