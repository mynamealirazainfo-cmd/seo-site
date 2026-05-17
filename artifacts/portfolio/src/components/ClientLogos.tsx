const clients = [
  { name: 'TechCrunch',    icon: '⚡' },
  { name: 'HubSpot',       icon: '🟠' },
  { name: 'Shopify',       icon: '🛒' },
  { name: 'Semrush',       icon: '📊' },
  { name: 'Forbes',        icon: '📰' },
  { name: 'Moz',           icon: '🔍' },
  { name: 'Ahrefs',        icon: '📈' },
  { name: 'Neil Patel',    icon: '🎯' },
  { name: 'Backlinko',     icon: '🔗' },
  { name: 'Search Engine Journal', icon: '📝' },
  { name: 'Content Marketing Institute', icon: '📣' },
  { name: 'Yoast',         icon: '🟢' },
];

const doubled = [...clients, ...clients];

export default function ClientLogos() {
  return (
    <section className="py-12 bg-[#F8FAFC] dark:bg-[#1E293B] border-y border-[#E2E8F0] dark:border-[#334155] transition-colors duration-300 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 mb-6" data-aos="fade-up" data-aos-duration="600">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-[#94A3B8]">
          Trusted by brands &amp; featured in
        </p>
      </div>

      {/* Marquee row 1 — left to right */}
      <div className="relative flex overflow-hidden mb-3 group">
        <div className="flex whitespace-nowrap animate-marquee-ltr group-hover:[animation-play-state:paused] will-change-transform">
          {doubled.map((client, i) => (
            <LogoBadge key={`a-${i}`} client={client} />
          ))}
        </div>
      </div>

      {/* Marquee row 2 — right to left */}
      <div className="relative flex overflow-hidden group">
        <div className="flex whitespace-nowrap animate-marquee-rtl group-hover:[animation-play-state:paused] will-change-transform">
          {[...doubled].reverse().map((client, i) => (
            <LogoBadge key={`b-${i}`} client={client} />
          ))}
        </div>
      </div>
    </section>
  );
}

function LogoBadge({ client }: { client: { name: string; icon: string } }) {
  return (
    <span className="inline-flex items-center gap-2.5 mx-3 px-5 py-2.5 bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] rounded-full shadow-sm hover:border-[#6366F1] hover:shadow-md transition-all duration-200 cursor-default select-none shrink-0">
      <span className="text-base leading-none">{client.icon}</span>
      <span className="text-sm font-semibold text-[#334155] dark:text-[#94A3B8] whitespace-nowrap">
        {client.name}
      </span>
    </span>
  );
}
