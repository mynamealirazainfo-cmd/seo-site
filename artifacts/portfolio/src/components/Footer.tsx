import { FaWhatsapp, FaEnvelope } from 'react-icons/fa';
import { useSiteContent } from '../context/SiteContentContext';

const navLinks = ['About', 'Services', 'Portfolio', 'Blog', 'Contact'];

export default function Footer() {
  const { content } = useSiteContent();
  const g = content.global;

  const scrollTo = (id: string) => {
    document.getElementById(id.toLowerCase())?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0F172A] text-white py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-8">
          <button onClick={() => scrollTo('home')} className="font-serif font-bold text-xl text-[#6366F1]" aria-label="Go to home">
            {g.name}<span className="text-[#6366F1]">.</span>
          </button>
          <nav className="flex flex-wrap justify-center gap-6" aria-label="Footer navigation">
            {navLinks.map((link) => (
              <button key={link} onClick={() => scrollTo(link)} className="text-white/70 hover:text-[#6366F1] transition-colors text-sm">
                {link}
              </button>
            ))}
          </nav>
        </div>
        <hr className="border-white/10 mb-6" />
        <div className="flex justify-center flex-wrap gap-6 mb-6">
          <a href="mailto:mynamealiraza.info@gmail.com" className="flex items-center gap-2 group text-white/70 hover:text-white transition-colors" aria-label="Email">
            <span className="w-10 h-10 rounded-full bg-white/10 group-hover:bg-[#6366F1] flex items-center justify-center transition-all duration-200">
              <FaEnvelope size={16} />
            </span>
            <span className="text-sm font-medium">mynamealiraza.info@gmail.com</span>
          </a>
          <a href="https://wa.me/923400798428" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 group text-white/70 hover:text-white transition-colors" aria-label="WhatsApp">
            <span className="w-10 h-10 rounded-full bg-white/10 group-hover:bg-[#25D366] flex items-center justify-center transition-all duration-200">
              <FaWhatsapp size={16} />
            </span>
            <span className="text-sm font-medium">+92 340 0798428</span>
          </a>

          {/* Social media sections hidden for now
          <a href={g.linkedin} className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#6366F1] flex items-center justify-center transition-all duration-200" aria-label="LinkedIn">
            <FaLinkedin size={16} />
          </a>
          <a href={g.twitter} className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#6366F1] flex items-center justify-center transition-all duration-200" aria-label="Twitter">
            <FaTwitter size={16} />
          </a>
          */}
        </div>
        <hr className="border-white/10 mb-6" />
        <div className="text-center">
          <p className="text-white/50 text-sm">{g.copyright}</p>
          <p className="text-white/30 text-xs mt-1">Built with ❤️ for better rankings.</p>
        </div>
      </div>
    </footer>
  );
}
