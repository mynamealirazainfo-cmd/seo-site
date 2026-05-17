const items = [
  '⭐ Just hired by a SaaS startup in Austin, TX',
  '🎉 120+ brands served across 15+ industries',
  '📈 Average 300% organic traffic growth for clients',
  '✍️ 500+ long-form articles published & ranked',
  '🏆 Top-rated SEO freelancer — 5.0 client rating',
  '🌍 Working with clients across US, UK & Australia',
  '🚀 3 clients hit page 1 of Google this month',
  '💬 80+ happy clients — 100% satisfaction rate',
];

const repeated = [...items, ...items];

export default function SocialProofTicker() {
  return (
    <div
      className="w-full bg-[#6366F1] overflow-hidden py-2.5"
      aria-label="Social proof ticker"
      data-testid="ticker-social-proof"
    >
      <div className="flex whitespace-nowrap animate-ticker will-change-transform">
        {repeated.map((item, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-2 text-white/90 text-xs font-medium px-8"
          >
            {item}
            <span className="text-white/40 select-none">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
