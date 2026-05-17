import { useEffect, useRef, useState } from 'react';
import { FaDownload } from 'react-icons/fa';
import { useSiteContent } from '../context/SiteContentContext';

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

export default function About() {
  const { content } = useSiteContent();
  const a = content.about;
  const g = content.global;
  const [animate, setAnimate] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setAnimate(true); observer.disconnect(); } },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="about" className="py-24 bg-[#F8FAFC] dark:bg-[#1E293B] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div data-aos="fade-right" data-aos-duration="700">
            <div className="relative">
              <div className="rounded-2xl bg-gradient-to-br from-[#6366F1]/20 to-indigo-200 dark:from-[#6366F1]/10 dark:to-indigo-900/30 aspect-square flex items-center justify-center shadow-lg max-w-md mx-auto overflow-hidden">
                {a.photoUrl ? (
                  <img src={a.photoUrl} alt="Ali Raza" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center text-[#6366F1]/60">
                    <div className="text-8xl mb-4">👤</div>
                    <p className="text-sm font-medium text-[#6366F1]/80">Profile Photo</p>
                  </div>
                )}
              </div>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#6366F1] text-white rounded-full px-5 py-2 text-sm font-semibold shadow-lg whitespace-nowrap">
                {a.experienceBadge}
              </div>
            </div>
          </div>

          <div data-aos="fade-left" data-aos-duration="700" data-aos-delay="100">
            <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">About Me</p>
            <h2 className="font-serif text-4xl font-bold text-[#0F172A] dark:text-white leading-tight mb-6">
              {a.heading}
            </h2>
            <p className="text-[#334155] dark:text-[#94A3B8] leading-relaxed mb-4">{a.bio1}</p>
            <p className="text-[#334155] dark:text-[#94A3B8] leading-relaxed mb-8">{a.bio2}</p>

            <div ref={ref} className="space-y-4 mb-8">
              {a.skills.map((skill, i) => (
                <div key={skill.label} style={{ transitionDelay: animate ? `${i * 80}ms` : '0ms' }}>
                  <SkillBar label={skill.label} level={skill.level} animate={animate} />
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
