import { useState } from 'react';
import { HiChevronDown } from 'react-icons/hi';
import { useSiteContent } from '../context/SiteContentContext';

function AccordionItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-[#E2E8F0] dark:border-[#334155] rounded-2xl overflow-hidden transition-all duration-200">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left bg-white dark:bg-[#1E293B] hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60 transition-colors duration-200"
        aria-expanded={open}
      >
        <span className="font-semibold text-[#0F172A] dark:text-white text-sm leading-snug pr-4">{q}</span>
        <span className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
          open ? 'bg-[#6366F1] text-white rotate-180' : 'bg-[#6366F1]/10 dark:bg-[#6366F1]/20 text-[#6366F1]'
        }`}>
          <HiChevronDown size={16} />
        </span>
      </button>
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${open ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-6 pb-5 bg-white dark:bg-[#1E293B]">
          <div className="h-px bg-[#E2E8F0] dark:bg-[#334155] mb-4" />
          <p className="text-[#334155] dark:text-[#94A3B8] text-sm leading-relaxed">{a}</p>
        </div>
      </div>
    </div>
  );
}

export default function Faq() {
  const { content } = useSiteContent();
  const f = content.faq;

  return (
    <section id="faq" className="py-24 bg-[#F8FAFC] dark:bg-[#1E293B] transition-colors duration-300">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-14" data-aos="fade-up" data-aos-duration="700">
          <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">{f.sectionLabel}</p>
          <h2 className="font-serif text-4xl font-bold text-[#0F172A] dark:text-white mb-4">{f.heading}</h2>
          <p className="text-[#94A3B8] leading-relaxed text-base">{f.description}</p>
        </div>
        <div className="space-y-3">
          {f.items.map((faq, i) => (
            <div key={i} data-aos="fade-up" data-aos-delay={i * 60} data-aos-duration="600">
              <AccordionItem q={faq.q} a={faq.a} index={i} />
            </div>
          ))}
        </div>
        <p className="text-center text-sm text-[#94A3B8] mt-10" data-aos="fade-up">
          Still have questions?{' '}
          <button onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })} className="text-[#6366F1] font-medium hover:underline">
            Send me a message →
          </button>
        </p>
      </div>
    </section>
  );
}
