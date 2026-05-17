import { FaSearch, FaPenNib, FaChartLine, FaTools, FaLink } from 'react-icons/fa';
import { services } from '../data/services';

const iconMap: Record<string, React.ReactNode> = {
  FaSearch: <FaSearch size={24} className="text-[#6366F1]" />,
  FaPenNib: <FaPenNib size={24} className="text-[#6366F1]" />,
  FaChartLine: <FaChartLine size={24} className="text-[#6366F1]" />,
  FaTools: <FaTools size={24} className="text-[#6366F1]" />,
  FaLink: <FaLink size={24} className="text-[#6366F1]" />,
};

export default function Services() {
  return (
    <section id="services" className="py-24 bg-white dark:bg-[#0F172A] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14" data-aos="fade-up" data-aos-duration="700">
          <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">
            What I Offer
          </p>
          <h2 className="font-serif text-4xl font-bold text-[#0F172A] dark:text-white">
            Services Designed to Grow Your Business
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div
              key={service.id}
              className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-8 hover:shadow-xl hover:-translate-y-1 hover:border-[#6366F1]/40 transition-all duration-300 group relative overflow-hidden"
              data-aos="fade-up"
              data-aos-delay={index * 100}
              data-aos-duration="700"
              data-testid={`card-service-${service.id}`}
            >
              {service.image && (
                <>
                  <div className="absolute inset-0 z-0">
                    <img src={service.image} alt="" className="w-full h-full object-cover opacity-[0.03] dark:opacity-[0.15] group-hover:opacity-[0.08] dark:group-hover:opacity-[0.25] transition-opacity duration-500" />
                  </div>
                  <div className="absolute inset-0 z-0 bg-gradient-to-t from-white via-white/80 to-transparent dark:from-[#1E293B] dark:via-[#1E293B]/80 dark:to-transparent pointer-events-none" />
                </>
              )}
              <div className="relative z-10 w-14 h-14 rounded-2xl bg-[#6366F1]/10 dark:bg-[#6366F1]/20 flex items-center justify-center mb-5 group-hover:bg-[#6366F1]/20 dark:group-hover:bg-[#6366F1]/30 transition-colors">
                {iconMap[service.icon]}
              </div>
              <h3 className="relative z-10 font-bold text-[#0F172A] dark:text-white text-xl mb-3">{service.title}</h3>
              <p className="relative z-10 text-[#334155] dark:text-[#94A3B8] leading-relaxed text-sm mb-5">{service.description}</p>
              <a
                href="#"
                className="relative z-10 text-[#6366F1] font-medium text-sm hover:underline inline-flex items-center gap-1"
                aria-label={`Learn more about ${service.title}`}
              >
                Learn More →
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
