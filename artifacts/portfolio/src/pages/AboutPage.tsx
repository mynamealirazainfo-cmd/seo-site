import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaDownload, FaLinkedin, FaTwitter, FaArrowLeft, FaCheck } from 'react-icons/fa';
import { HiMail } from 'react-icons/hi';

const skillBars = [
  { label: 'SEO Strategy', level: 95 },
  { label: 'Content Writing', level: 92 },
  { label: 'Keyword Research', level: 90 },
  { label: 'On-Page SEO', level: 88 },
  { label: 'Technical SEO', level: 82 },
  { label: 'Link Building', level: 78 },
];

const timeline = [
  { year: '2025', role: 'Senior SEO Consultant', company: 'Freelance', desc: 'Working with SaaS and e-commerce brands on full-service SEO engagements. 120+ projects completed.' },
  { year: '2023', role: 'Content Strategist', company: 'GrowthLab Agency', desc: 'Led a team of 6 writers, overseeing content strategy for 30+ client accounts across the US and UK.' },
  { year: '2021', role: 'SEO Specialist', company: 'DigitalEdge Inc.', desc: 'Managed on-page SEO, link building, and technical audits for mid-market e-commerce brands.' },
  { year: '2020', role: 'Freelance Content Writer', company: 'Self-employed', desc: 'Started freelancing while finishing a degree in Communications. First 10 clients. First 300% traffic result.' },
];

const values = [
  { title: 'Transparency', desc: 'No vanity metrics. You get the numbers that actually affect your business.' },
  { title: 'Data-led decisions', desc: 'Every recommendation is backed by data — not gut feeling or trends.' },
  { title: 'Speed of execution', desc: 'Most projects kick off within 5 business days. I don\'t believe in slow starts.' },
  { title: 'Long-term thinking', desc: 'I optimise for sustainable rankings, not quick wins that evaporate.' },
];

function SkillBar({ label, level, animate }: { label: string; level: number; animate: boolean }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-sm font-medium text-[#334155] dark:text-[#CBD5E1]">{label}</span>
        <span className="text-sm font-semibold text-[#6366F1]">{level}%</span>
      </div>
      <div className="h-2 w-full bg-[#E2E8F0] dark:bg-[#334155] rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#6366F1] to-indigo-400 rounded-full transition-all duration-1000 ease-out"
          style={{ width: animate ? `${level}%` : '0%' }}
        />
      </div>
    </div>
  );
}

export default function AboutPage() {
  const [animate, setAnimate] = useState(false);
  const skillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const el = skillRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setAnimate(true); observer.disconnect(); } },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-[#0F172A] transition-colors duration-300">

      {/* Hero */}
      <div className="bg-gradient-to-br from-[#6366F1] to-purple-600 py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-28 h-28 rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-6 border-2 border-white/30 shadow-2xl overflow-hidden">
            <img src="/profile.webp" alt="Ali Raza" className="w-full h-full object-cover" />
          </div>
          <h1 className="font-serif text-5xl font-extrabold text-white mb-3">Ali Raza</h1>
          <p className="text-white/80 text-lg font-medium mb-6">SEO Expert & Professional Content Writer</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="inline-flex items-center gap-2 bg-white/15 text-white/90 rounded-full px-4 py-2 text-sm font-medium backdrop-blur-sm border border-white/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Available for Freelance
            </span>
            <span className="inline-flex items-center gap-2 bg-white/15 text-white/90 rounded-full px-4 py-2 text-sm font-medium backdrop-blur-sm border border-white/20">
              📍 New York, USA
            </span>
            <span className="inline-flex items-center gap-2 bg-white/15 text-white/90 rounded-full px-4 py-2 text-sm font-medium backdrop-blur-sm border border-white/20">
              ⭐ 5.0 Rating · 80+ Clients
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-16">

        {/* Bio */}
        <div className="grid lg:grid-cols-3 gap-12 mb-20">
          <div className="lg:col-span-2">
            <p className="text-[#6366F1] text-xs font-bold uppercase tracking-widest mb-3">My Story</p>
            <h2 className="font-serif text-3xl font-bold text-[#0F172A] dark:text-white mb-6">
              I turned a passion for writing into a career built on measurable results
            </h2>
            <div className="space-y-4 text-[#334155] dark:text-[#94A3B8] leading-relaxed text-sm">
              <p>
                I started my freelance journey in 2020 while finishing a Communications degree — writing blog posts for small businesses who wanted to compete online but had no idea where to begin with SEO. What began as a side project quickly became a full-time obsession.
              </p>
              <p>
                The turning point was landing my first SaaS client. They had great content, but nobody was finding it. Within four months of restructuring their content strategy and fixing their on-page SEO, organic traffic had grown by 300%. That result — and the client's reaction to seeing it in Google Search Console — hooked me completely.
              </p>
              <p>
                Since then I've worked with 80+ brands across e-commerce, B2B SaaS, professional services, and local business. I've managed content teams, built link acquisition campaigns from scratch, and conducted technical audits for sites with millions of pages.
              </p>
              <p>
                My approach is simple: I treat your website like a product. Everything I do is measured, everything is intentional, and I only recommend strategies I would use for my own business.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to="/#contact" className="inline-flex items-center gap-2 border-2 border-[#6366F1] bg-[#6366F1] text-white rounded-full px-6 py-3 text-sm font-semibold hover:bg-indigo-700 hover:border-indigo-700 transition-all duration-200 shadow-md">
                <HiMail size={15} /> Get in Touch
              </Link>
            </div>
          </div>

          {/* Stats sidebar */}
          <div className="space-y-4">
            {[
              { value: '120+', label: 'Projects Completed' },
              { value: '80+', label: 'Happy Clients' },
              { value: '5+', label: 'Years Experience' },
              { value: '300%', label: 'Avg. Traffic Growth' },
              { value: '5.0', label: 'Client Rating' },
            ].map(stat => (
              <div key={stat.label} className="bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl px-6 py-4 flex items-center gap-4">
                <span className="font-serif text-3xl font-extrabold text-[#6366F1]">{stat.value}</span>
                <span className="text-sm font-medium text-[#334155] dark:text-[#94A3B8]">{stat.label}</span>
              </div>
            ))}
            <div className="flex gap-3 pt-2">
              <a href="#" aria-label="LinkedIn" className="w-10 h-10 rounded-full bg-[#6366F1]/10 flex items-center justify-center text-[#6366F1] hover:bg-[#6366F1] hover:text-white transition-all duration-200">
                <FaLinkedin size={16} />
              </a>
              <a href="#" aria-label="Twitter" className="w-10 h-10 rounded-full bg-[#6366F1]/10 flex items-center justify-center text-[#6366F1] hover:bg-[#6366F1] hover:text-white transition-all duration-200">
                <FaTwitter size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* Values */}
        <div className="mb-20">
          <p className="text-[#6366F1] text-xs font-bold uppercase tracking-widest mb-3">What I Believe In</p>
          <h2 className="font-serif text-3xl font-bold text-[#0F172A] dark:text-white mb-8">Core Values</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {values.map((v) => (
              <div key={v.title} className="bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-6 hover:border-[#6366F1] hover:shadow-md transition-all duration-200">
                <div className="w-8 h-8 rounded-lg bg-[#6366F1]/10 flex items-center justify-center mb-4">
                  <FaCheck size={13} className="text-[#6366F1]" />
                </div>
                <h3 className="font-bold text-[#0F172A] dark:text-white text-sm mb-2">{v.title}</h3>
                <p className="text-[#94A3B8] text-xs leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Skill bars */}
        <div className="mb-20">
          <p className="text-[#6366F1] text-xs font-bold uppercase tracking-widest mb-3">Expertise</p>
          <h2 className="font-serif text-3xl font-bold text-[#0F172A] dark:text-white mb-8">Skill Levels</h2>
          <div ref={skillRef} className="grid sm:grid-cols-2 gap-x-12 gap-y-5 max-w-3xl">
            {skillBars.map((skill, i) => (
              <div key={skill.label} style={{ transitionDelay: animate ? `${i * 80}ms` : '0ms' }}>
                <SkillBar label={skill.label} level={skill.level} animate={animate} />
              </div>
            ))}
          </div>
        </div>

        {/* Career timeline */}
        <div className="mb-20">
          <p className="text-[#6366F1] text-xs font-bold uppercase tracking-widest mb-3">Experience</p>
          <h2 className="font-serif text-3xl font-bold text-[#0F172A] dark:text-white mb-8">Career Timeline</h2>
          <div className="relative pl-8 border-l-2 border-[#E2E8F0] dark:border-[#334155] space-y-10">
            {timeline.map((item, i) => (
              <div key={i} className="relative">
                <div className="absolute -left-[37px] w-7 h-7 rounded-full bg-[#6366F1] border-4 border-white dark:border-[#0F172A] flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-white" />
                </div>
                <div className="bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-6">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <span className="bg-[#6366F1]/10 text-[#6366F1] text-xs font-bold rounded-full px-3 py-1">{item.year}</span>
                    <h3 className="font-bold text-[#0F172A] dark:text-white text-sm">{item.role}</h3>
                    <span className="text-[#94A3B8] text-xs">@ {item.company}</span>
                  </div>
                  <p className="text-[#334155] dark:text-[#94A3B8] text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center bg-gradient-to-br from-[#6366F1] to-purple-600 rounded-3xl py-14 px-8">
          <h2 className="font-serif text-3xl font-bold text-white mb-3">Ready to grow your organic traffic?</h2>
          <p className="text-white/80 text-sm mb-8 max-w-md mx-auto">Most projects kick off within 5 business days. Let's talk about what's possible for your business.</p>
          <Link
            to="/#contact"
            className="inline-block bg-white text-[#6366F1] rounded-full px-8 py-3.5 font-bold text-sm hover:scale-105 hover:shadow-xl transition-all duration-200"
          >
            Start the Conversation →
          </Link>
        </div>

        {/* Back */}
        <div className="mt-12 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-[#6366F1] font-semibold hover:gap-3 transition-all duration-200 text-sm">
            <FaArrowLeft size={13} /> Back to Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
