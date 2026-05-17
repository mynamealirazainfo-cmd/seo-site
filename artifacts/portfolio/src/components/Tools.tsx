const categories = [
  {
    label: 'SEO & Research',
    tools: [
      { name: 'Ahrefs',                emoji: '📊', desc: 'Backlink & keyword research' },
      { name: 'Semrush',               emoji: '🔍', desc: 'Competitor & rank tracking'  },
      { name: 'Google Search Console', emoji: '🟢', desc: 'Performance & indexing'      },
      { name: 'Moz Pro',               emoji: '🔵', desc: 'Domain authority & audits'   },
    ],
  },
  {
    label: 'Content Optimisation',
    tools: [
      { name: 'Surfer SEO',   emoji: '🌊', desc: 'On-page content scoring'     },
      { name: 'Clearscope',   emoji: '🎯', desc: 'Keyword relevance grading'   },
      { name: 'Frase',        emoji: '✍️', desc: 'AI-assisted content briefs'  },
      { name: 'MarketMuse',   emoji: '📝', desc: 'Topic authority mapping'     },
    ],
  },
  {
    label: 'Analytics & Reporting',
    tools: [
      { name: 'Google Analytics 4', emoji: '📈', desc: 'Traffic & event tracking'  },
      { name: 'Looker Studio',      emoji: '📉', desc: 'Custom reporting dashboards' },
      { name: 'Hotjar',             emoji: '🔥', desc: 'Heatmaps & user sessions'   },
      { name: 'Screaming Frog',     emoji: '🐸', desc: 'Technical SEO crawling'     },
    ],
  },
  {
    label: 'Writing & CMS',
    tools: [
      { name: 'WordPress',  emoji: '🟦', desc: 'CMS publishing & SEO plugins' },
      { name: 'Notion',     emoji: '⬜', desc: 'Content planning & briefs'    },
      { name: 'Grammarly',  emoji: '✅', desc: 'Grammar & tone checking'       },
      { name: 'Hemingway',  emoji: '📖', desc: 'Readability optimisation'      },
    ],
  },
];

export default function Tools() {
  return (
    <section className="py-24 bg-white dark:bg-[#0F172A] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6">

        {/* Heading */}
        <div className="text-center mb-14" data-aos="fade-up" data-aos-duration="700">
          <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">
            My Toolkit
          </p>
          <h2 className="font-serif text-4xl font-bold text-[#0F172A] dark:text-white mb-4">
            Tools I Use Every Day
          </h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto text-sm leading-relaxed">
            Industry-standard platforms and software that power every strategy, audit, and article I deliver.
          </p>
        </div>

        {/* Category grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {categories.map((cat, ci) => (
            <div
              key={cat.label}
              data-aos="fade-up"
              data-aos-delay={ci * 80}
              data-aos-duration="700"
            >
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-4 px-1">
                {cat.label}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {cat.tools.map((tool) => (
                  <div
                    key={tool.name}
                    className="group flex items-center gap-3 bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl px-4 py-3.5 hover:border-[#6366F1] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default"
                  >
                    <div className="w-9 h-9 rounded-lg bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-lg shrink-0 shadow-sm group-hover:scale-110 transition-transform duration-200">
                      {tool.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0F172A] dark:text-white leading-tight truncate">
                        {tool.name}
                      </div>
                      <div className="text-[11px] text-[#94A3B8] leading-tight mt-0.5 truncate">
                        {tool.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom note */}
        <div
          className="mt-12 rounded-2xl bg-[#6366F1]/5 dark:bg-[#6366F1]/10 border border-[#6366F1]/20 dark:border-[#6366F1]/30 px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4"
          data-aos="fade-up"
          data-aos-delay="350"
          data-aos-duration="700"
        >
          <p className="text-[#334155] dark:text-[#94A3B8] text-sm text-center sm:text-left">
            <span className="font-semibold text-[#6366F1]">Tool-agnostic approach</span> — I adapt to whatever stack your team already uses. No costly new subscriptions required.
          </p>
          <button
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            className="shrink-0 border-2 border-[#6366F1] text-[#6366F1] hover:bg-[#6366F1] hover:text-white font-semibold text-sm px-6 py-2.5 rounded-full transition-all duration-200 whitespace-nowrap hover:scale-105"
          >
            Discuss Your Stack
          </button>
        </div>
      </div>
    </section>
  );
}
