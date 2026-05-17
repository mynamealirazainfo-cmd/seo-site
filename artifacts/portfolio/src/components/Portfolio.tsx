import { useState } from 'react';
import { Link } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import { portfolioItems } from '../data/portfolio';

// Generate default fields since local data is missing some API fields
const localProjects = portfolioItems.map((p, i) => ({
  ...p,
  slug: p.link || '#',
  gradient: ['from-indigo-500 to-purple-500', 'from-emerald-400 to-cyan-500', 'from-rose-400 to-orange-500'][i % 3]
}));

interface Project {
  id: number; title: string; slug: string; client?: string; category: string;
  result?: string; gradient: string; tag?: string;
}

export default function Portfolio() {
  const [projects] = useState<Project[]>(localProjects as any);
  const [active, setActive] = useState('All');
  const [emblaRef] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps' });

  const categories = ['All', ...Array.from(new Set(projects.map(p => p.category)))];
  const filtered = active === 'All' ? projects : projects.filter(p => p.category === active);

  if (!projects.length) return null;

  return (
    <section id="portfolio" className="py-24 bg-[#F8FAFC] dark:bg-[#1E293B] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-10" data-aos="fade-up" data-aos-duration="700">
          <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">
            My Work
          </p>
          <h2 className="font-serif text-4xl font-bold text-[#0F172A] dark:text-white">
            Case Studies &amp; Results
          </h2>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-12" data-aos="fade-up" data-aos-delay="100">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-200 ${active === cat
                  ? 'bg-[#6366F1] text-white shadow-md'
                  : 'border border-[#E2E8F0] dark:border-[#334155] text-[#334155] dark:text-[#94A3B8] hover:border-[#6366F1] hover:text-[#6366F1]'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="overflow-hidden mb-8 px-2" ref={emblaRef}>
          <div className="flex -ml-4 cursor-grab active:cursor-grabbing">
            {filtered.map((item, index) => (
              <div key={item.id} className="min-w-[100%] md:min-w-[50%] pl-4 shrink-0" data-aos="fade-up" data-aos-delay={index * 100}>
                <Link
                  to={item.slug !== '#' ? `/portfolio/${item.slug}` : '#'}
                  className="group bg-white dark:bg-[#0F172A] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-transparent dark:border-[#334155] block h-full flex flex-col"
                >
                  <div className={`h-40 bg-gradient-to-br ${item.gradient} flex items-end p-5 shrink-0`}>
                    <span className="bg-white/20 text-white text-xs rounded-full px-3 py-1 font-medium backdrop-blur-sm">
                      {item.tag ?? item.category}
                    </span>
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <span className="self-start bg-[#6366F1]/10 dark:bg-[#6366F1]/20 text-[#6366F1] text-[11px] font-bold uppercase tracking-wider rounded-full px-3 py-1">
                      {item.category}
                    </span>
                    <h3 className="font-bold text-[#0F172A] dark:text-white text-xl mt-4 mb-3">{item.title}</h3>
                    <p className="text-[#334155] dark:text-[#94A3B8] text-sm leading-relaxed mb-4 flex-1">{item.result}</p>
                    <hr className="my-5 border-[#E2E8F0] dark:border-[#334155]" />
                    <span className="text-[#6366F1] font-bold text-sm flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                      Read Case Study <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center mt-10" data-aos="fade-up" data-aos-delay="200">
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 border-2 border-[#6366F1] text-[#6366F1] rounded-full px-7 py-3 font-bold text-sm hover:bg-[#6366F1] hover:text-white transition-all duration-200"
          >
            View All Case Studies →
          </Link>
        </div>
      </div>
    </section>
  );
}
