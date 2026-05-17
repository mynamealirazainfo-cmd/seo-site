import { FaCheck } from 'react-icons/fa';
import { useSiteContent } from '../context/SiteContentContext';

export default function Pricing() {
  const { content } = useSiteContent();
  const p = content.pricing;

  const scrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="pricing" className="py-24 bg-white dark:bg-[#0F172A] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14" data-aos="fade-up" data-aos-duration="700">
          <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">{p.sectionLabel}</p>
          <h2 className="font-serif text-4xl font-bold text-[#0F172A] dark:text-white mb-4">{p.heading}</h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto text-base leading-relaxed">{p.description}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-start">
          {p.plans.map((plan, index) => (
            <div
              key={plan.name}
              data-aos="fade-up"
              data-aos-delay={index * 100}
              data-aos-duration="700"
              className={`relative rounded-2xl p-8 flex flex-col transition-all duration-300 ${
                plan.highlight
                  ? 'bg-[#6366F1] text-white shadow-2xl shadow-indigo-200 dark:shadow-indigo-900/40 scale-105'
                  : 'bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:shadow-xl hover:-translate-y-1'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-white text-[#6366F1] text-xs font-bold rounded-full px-4 py-1.5 shadow-md whitespace-nowrap">
                    {plan.badge}
                  </span>
                </div>
              )}
              <p className={`text-sm font-semibold uppercase tracking-widest mb-2 ${plan.highlight ? 'text-indigo-200' : 'text-[#6366F1]'}`}>
                {plan.name}
              </p>
              <div className="flex items-end gap-1 mb-2">
                <span className={`font-serif text-5xl font-extrabold ${plan.highlight ? 'text-white' : 'text-[#0F172A] dark:text-white'}`}>
                  {plan.price}
                </span>
                <span className={`mb-2 text-sm font-medium ${plan.highlight ? 'text-indigo-200' : 'text-[#94A3B8]'}`}>
                  {plan.period}
                </span>
              </div>
              <p className={`text-sm leading-relaxed mb-6 ${plan.highlight ? 'text-indigo-100' : 'text-[#94A3B8]'}`}>
                {plan.tagline}
              </p>
              <div className={`h-px mb-6 ${plan.highlight ? 'bg-white/20' : 'bg-[#E2E8F0] dark:bg-[#334155]'}`} />
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span className={`mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center ${plan.highlight ? 'bg-white/20' : 'bg-[#6366F1]/10 dark:bg-[#6366F1]/20'}`}>
                      <FaCheck size={8} className={plan.highlight ? 'text-white' : 'text-[#6366F1]'} />
                    </span>
                    <span className={`text-sm leading-snug ${plan.highlight ? 'text-indigo-100' : 'text-[#334155] dark:text-[#94A3B8]'}`}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
              <button
                onClick={scrollToContact}
                className={`w-full rounded-full py-3.5 font-semibold text-sm transition-all duration-300 hover:scale-[1.02] ${
                  plan.highlight ? 'bg-white text-[#6366F1] hover:bg-indigo-50' : 'bg-[#6366F1] text-white hover:bg-indigo-700'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-[#94A3B8] mt-10" data-aos="fade-up" data-aos-delay="300">
          Need something custom?{' '}
          <button onClick={scrollToContact} className="text-[#6366F1] font-medium hover:underline">
            Let&apos;s build a package around your goals →
          </button>
        </p>
      </div>
    </section>
  );
}
