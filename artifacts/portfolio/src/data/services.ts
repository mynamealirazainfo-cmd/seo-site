export const services = [
  {
    id: "technical-seo",
    slug: "technical-seo",
    title: "Technical SEO Audits & Fixes",
    description: "Deep dive into your website's architecture to solve crawlability, indexing issues, and Core Web Vitals limitations.",
    icon: "FaTools",
    image: "/images/seo-audit.png"
  },
  {
    id: "content-strategy",
    slug: "content-strategy",
    title: "Content Strategy & Copywriting",
    description: "Data-backed pillar content strategies paired with long-form SEO blog writing that captivates and converts.",
    icon: "FaPenNib",
    image: "/images/content-strategy.png"
  },
  {
    id: "link-building",
    slug: "link-building",
    title: "High-Authority Link Building",
    description: "Manual outreach campaigns to secure white-hat backlinks from top DR domains in your industry.",
    icon: "FaLink",
    image: "/images/link-building.png"
  }
];

export const getServiceBySlug = (slug: string) => services.find(s => s.slug === slug);
