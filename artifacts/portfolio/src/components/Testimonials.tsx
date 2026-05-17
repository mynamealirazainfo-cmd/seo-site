import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { FaStar } from 'react-icons/fa';
import { testimonials } from '../data/testimonials';

export default function Testimonials() {
  const settings = {
    dots: true,
    arrows: false,
    infinite: true,
    autoplay: true,
    autoplaySpeed: 4000,
    speed: 600,
    slidesToShow: 3,
    slidesToScroll: 1,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 2 } },
      { breakpoint: 640, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <section id="testimonials" className="py-24 bg-[#0F172A]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14" data-aos="fade-up" data-aos-duration="700">
          <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">
            Kind Words
          </p>
          <h2 className="font-serif text-4xl font-bold text-white">
            What My Clients Say
          </h2>
        </div>

        <div data-aos="fade-up" data-aos-delay="100" data-aos-duration="700">
          <Slider {...settings}>
            {testimonials.map((t) => (
              <div key={t.id} className="px-3">
                <div
                  className="relative h-full bg-white/5 border border-white/10 hover:border-[#6366F1]/50 rounded-2xl p-8 overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#6366F1]/20 cursor-grab active:cursor-grabbing group"
                  data-testid={`card-testimonial-${t.id}`}
                >
                  <div className="absolute top-4 right-6 text-8xl font-serif text-[#6366F1]/20 group-hover:text-[#6366F1]/40 leading-none select-none transition-colors duration-300">
                    &ldquo;
                  </div>

                  <div className="flex gap-1 mb-4 relative z-10">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <FaStar key={i} className="text-yellow-400" size={14} />
                    ))}
                  </div>

                  <p className="text-white/80 italic leading-relaxed mb-6 relative z-10 text-sm">
                    &ldquo;{t.quote}&rdquo;
                  </p>

                  <div className="flex items-center gap-3 relative z-10">
                    <div className="w-10 h-10 rounded-full bg-[#6366F1]/30 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm">{t.name}</div>
                      <div className="text-[#94A3B8] text-xs">{t.company}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
}
