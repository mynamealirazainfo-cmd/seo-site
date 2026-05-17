export interface BlogPost {
  id: number;
  slug: string;
  category: string;
  title: string;
  date: string;
  readTime: string;
  excerpt: string;
  gradient: string;
  tags: string[];
  keyTakeaways: string[];
  body: string;
}

export const blogPosts: BlogPost[] = [
  {
    id: 1,
    slug: 'on-page-seo-techniques-2025',
    category: 'SEO',
    title: '10 On-Page SEO Techniques That Still Work in 2025',
    date: 'April 12, 2025',
    readTime: '5 min read',
    excerpt: 'On-page SEO is the foundation of any successful search strategy. Here are the techniques that are still driving results.',
    gradient: 'from-indigo-400 to-purple-500',
    tags: ['On-Page SEO', 'Rankings', 'Content'],
    keyTakeaways: [
      'Title tags and internal linking still deliver the highest on-page ROI in 2025.',
      'Match content format to search intent before touching a single keyword.',
      'Featured snippet optimisation can lift CTR without changing your position.',
      'Updating and consolidating thin content often beats publishing new articles.',
    ],
    body: `On-page SEO remains one of the highest-leverage activities you can do to improve your search rankings. While the landscape has shifted significantly over the years, these 10 techniques continue to deliver consistent results for my clients.

**1. Optimise your title tag and meta description.**
These are still the first things Google reads. Make sure your primary keyword appears naturally in the first 60 characters of your title.

**2. Use heading hierarchy properly.**
One H1 per page, structured H2s and H3s that reflect your content's logical outline. This helps both users and crawlers navigate your content.

**3. Write for search intent first.**
Before optimising anything, understand what the searcher actually wants — informational, navigational, or transactional. Match your content format to that intent.

**4. Internal linking with descriptive anchor text.**
Every post you publish should link to at least 3 relevant internal pages. Use keyword-rich anchor text that tells Google what the destination page is about.

**5. Optimise your images.**
Compress images, use descriptive file names, and always fill in the alt attribute with context that serves visually impaired users and search engines alike.

**6. Improve page speed.**
Core Web Vitals are a ranking factor. Use lazy loading, defer non-critical JavaScript, and serve images in next-gen formats like WebP.

**7. Update and consolidate thin content.**
Old posts under 600 words that get no traffic should either be expanded or merged into stronger posts. Thin content dilutes your site's overall authority.

**8. Add structured data markup.**
Schema.org markup for articles, FAQs, and how-tos can earn rich snippets that dramatically increase click-through rates.

**9. Optimise for featured snippets.**
Format key answers as concise 40–60 word paragraphs directly below a question-style H2. Tables and numbered lists also qualify frequently.

**10. Monitor and iterate.**
Use Google Search Console weekly. Sort by impressions, find pages on positions 5–20, and make targeted improvements. This is where most of the ROI is.`,
  },
  {
    id: 2,
    slug: 'write-blog-posts-that-rank',
    category: 'Content Writing',
    title: 'How to Write Blog Posts That Actually Rank on Google',
    date: 'March 28, 2025',
    readTime: '7 min read',
    excerpt: 'Great content alone is not enough. Discover the content writing framework I use to create posts that rank and convert.',
    gradient: 'from-sky-400 to-cyan-500',
    tags: ['Content Writing', 'Blogging', 'SEO'],
    keyTakeaways: [
      'Keyword validation before writing a single word saves hours of wasted effort.',
      'Search intent analysis tells you the content format you must match to rank.',
      'Unique data, case studies, or frameworks are what earn backlinks naturally.',
      'Contextual CTAs aligned to reader intent convert far better than generic banners.',
    ],
    body: `Writing a blog post that ranks is fundamentally different from writing one that sounds good. The internet is littered with beautifully written articles that nobody will ever read because they were built without any consideration for search.

Here is the exact framework I follow for every long-form piece I write.

**Step 1: Validate the keyword before writing a single word.**
I use Ahrefs to check monthly search volume, keyword difficulty, and — most importantly — what's currently ranking on page 1. If the top 10 results are all major publications with DR 80+, I find a more specific angle.

**Step 2: Analyse search intent.**
I open the top 5 results and note: What format are they? (List, guide, comparison?) How long are they? What questions do they answer? What do they all cover? This tells me the minimum bar I need to clear.

**Step 3: Build a semantic outline.**
Using tools like Clearscope or Surfer SEO, I identify the supporting topics and related terms I need to cover to show topical authority. An outline built this way is both user-friendly and algorithmically complete.

**Step 4: Write for humans, optimise for machines.**
I draft the entire post for the reader first — clear transitions, short paragraphs, direct answers. Then I optimise: ensure the primary keyword appears in the title, first 100 words, and naturally throughout at a sensible density.

**Step 5: Add unique value.**
Every post I write contains at least one element that doesn't exist elsewhere — a custom data table, a personal case study, an original framework, or a contrarian take. This is what earns backlinks and keeps bounce rates low.

**Step 6: Optimise for conversion.**
A blog post that ranks but doesn't convert is a missed opportunity. I include contextual CTAs aligned with the reader's intent — not generic "Contact Me" banners, but specific offers that make sense at that moment in the funnel.`,
  },
  {
    id: 3,
    slug: 'keyword-research-complete-guide-2025',
    category: 'SEO',
    title: "Keyword Research in 2025: The Complete Beginner's Guide",
    date: 'March 10, 2025',
    readTime: '9 min read',
    excerpt: 'Keyword research has evolved. Here is the exact process I follow to find low-competition, high-intent keywords that convert.',
    gradient: 'from-rose-400 to-pink-500',
    tags: ['Keyword Research', 'SEO Strategy', 'Beginners'],
    keyTakeaways: [
      "The language your audience uses — not tool suggestions — should drive your keyword list.",
      'Map every keyword to a funnel stage; weight heavily towards consideration and decision terms.',
      'Always manually inspect the top 10 before trusting a keyword difficulty score.',
      'Long-tail cluster strategies consistently outperform single head-term targeting.',
    ],
    body: `Keyword research in 2025 looks nothing like it did five years ago. With AI Overviews, zero-click searches, and increasingly sophisticated searcher behaviour, the old "target high volume, low competition" playbook has real limitations.

Here is the modern process I use with every new client.

**Start with your audience, not a tool.**
Before opening Ahrefs or Semrush, I spend time understanding who the searcher actually is. What problem are they solving? What words do they use — not the industry jargon, but their words? Reddit, Quora, and Amazon reviews are gold mines for this.

**Map keywords to funnel stages.**
Not all keywords are equal. "What is SEO" attracts people who will never buy anything. "SEO consultant for SaaS" attracts buyers. I build keyword maps that cover all stages: awareness, consideration, and decision — with a heavier weight on the latter two.

**Use the keyword difficulty metric carefully.**
KD scores from tools are useful directionally but imperfect. I always manually check the top 10: Are they targeting this keyword specifically, or just ranking incidentally? A DR 70 site ranking for a keyword it barely targets is a weakness I can exploit.

**Find long-tail clusters.**
One pillar page supported by 8–12 cluster posts around related long-tail terms will consistently outrank a single over-optimised article. This is the topical authority model, and it works.

**Prioritise by business value, not just traffic.**
A keyword with 200 monthly searches that converts at 8% is worth more than one with 10,000 searches and a 0.1% conversion rate. Always calculate potential value, not just potential traffic.`,
  },
  {
    id: 4,
    slug: 'content-calendar-doubled-organic-traffic',
    category: 'Content Strategy',
    title: "The Content Calendar That Doubled My Client's Organic Traffic",
    date: 'February 22, 2025',
    readTime: '6 min read',
    excerpt: 'A well-structured content calendar is the difference between random blogging and a systematic traffic engine. Here is the exact template I use.',
    gradient: 'from-amber-400 to-orange-500',
    tags: ['Content Strategy', 'Planning', 'Traffic Growth'],
    keyTakeaways: [
      'A content calendar built around outcomes — not output — is what creates compounding traffic.',
      'Tier 1 pillar content (monthly) builds authority; Tier 2 clusters (weekly) capture long-tail.',
      'Updating top-20 posts every 90 days often outperforms publishing new content.',
      '112% organic growth in 6 months is possible with structure alone — no link building required.',
    ],
    body: `Most brands treat their content calendar as a publishing schedule. They decide when to post, assign writers, and hit publish. That is not a content strategy — it is a content treadmill.

The calendar I use for my clients is built around outcomes, not outputs. Here is how it works.

**Tier 1: Cornerstone content (monthly).**
These are 2,000–4,000 word pillar posts targeting high-value primary keywords. They take the most time but build the most authority. One per month is the right cadence for most businesses.

**Tier 2: Cluster content (weekly).**
Each pillar post needs supporting cluster articles targeting related long-tail terms. These are 800–1,500 words, faster to produce, and all interlink back to the pillar.

**Tier 3: Topical coverage (bi-weekly).**
News-related posts, trend pieces, and quick answers to emerging questions. These capture opportunistic traffic and signal freshness to Google.

**The update cycle.**
Every 90 days, I review the top 20 traffic-driving posts and update them. Adding new statistics, expanding thin sections, and improving internal links is often more valuable than publishing new content.

The result for one e-commerce client: 112% increase in organic sessions in 6 months with zero link building — purely from consistent, structured content production.`,
  },
  {
    id: 5,
    slug: 'core-web-vitals-2025',
    category: 'Technical SEO',
    title: "Core Web Vitals in 2025: What Still Matters and What Doesn't",
    date: 'February 5, 2025',
    readTime: '8 min read',
    excerpt: "Google's Core Web Vitals have evolved. Here's an honest breakdown of which metrics are actually impacting your rankings right now.",
    gradient: 'from-emerald-400 to-teal-500',
    tags: ['Technical SEO', 'Core Web Vitals', 'Page Speed'],
    keyTakeaways: [
      'LCP under 2.5s remains critical — hero image optimisation is the fastest win.',
      'INP (replacing FID) is the metric most sites fail on without realising it.',
      'CLS issues from un-sized images take less than an hour to fix and show results within days.',
      'Core Web Vitals are a tiebreaker — great content still beats a perfect CWV score.',
    ],
    body: `When Core Web Vitals were introduced, there was a wave of panic across the SEO community. In practice, their direct ranking impact has been more nuanced than the initial warnings suggested — but that doesn't mean you can ignore them.

Here is an honest assessment of what matters in 2025.

**Largest Contentful Paint (LCP) — still very important.**
LCP measures how fast your main content loads. A score under 2.5 seconds is the target. The biggest wins come from: optimising your largest image (usually a hero banner), using a CDN, and eliminating render-blocking resources.

**Interaction to Next Paint (INP) — the new one to watch.**
INP replaced FID and measures responsiveness across the full session. Sites with heavy JavaScript, large DOM trees, or excessive third-party scripts tend to struggle here. Auditing and deferring non-critical scripts is the first step.

**Cumulative Layout Shift (CLS) — easier to fix than you think.**
Most CLS issues come from images without explicit dimensions and dynamically injected content (ads, cookie banners). Set explicit width/height on all images. It takes an hour and moves the needle immediately.

**The honest truth about ranking impact.**
Core Web Vitals are a tiebreaker, not a primary ranking factor. A site with excellent CWV scores but poor content will not outrank a site with great content and average CWV. Fix them, but don't let CWV obsession distract from content and authority building.`,
  },
  {
    id: 6,
    slug: 'link-building-strategies-2025',
    category: 'Link Building',
    title: 'The Only Link Building Strategies Worth Your Time in 2025',
    date: 'January 18, 2025',
    readTime: '10 min read',
    excerpt: 'Most link building tactics are dead or too risky. These are the four approaches that still consistently earn high-quality backlinks.',
    gradient: 'from-violet-400 to-purple-600',
    tags: ['Link Building', 'Backlinks', 'Off-Page SEO'],
    keyTakeaways: [
      'Digital PR earns links from outlets that would never accept a traditional guest post.',
      'Original research data can earn links passively for years after a single publication.',
      'Resource page outreach converts at 5–15% with a personalised, relevant pitch.',
      'Avoid any link tactic that comes packaged, scaled, or sold by volume.',
    ],
    body: `Link building remains one of the most misunderstood areas of SEO. The industry is littered with agencies selling packages of low-quality links that do nothing or actively harm your site.

Here are the only four approaches I recommend to clients.

**1. Digital PR.**
Create genuinely newsworthy data, research, or stories and pitch them to journalists. When done well, this earns links from national publications, industry media, and high-authority sites that would never accept a guest post. It requires investment but produces links that move the needle.

**2. Original research and data.**
Publish surveys, studies, or data analyses that journalists and bloggers will reference. A well-promoted data piece can earn hundreds of links over its lifetime. The key: ask questions your industry is genuinely curious about.

**3. Resource page link building.**
Find resource pages in your niche that link to helpful tools and guides. If you have content that genuinely belongs on those lists, a personalised email to the page owner works far more often than you'd expect. Conversion rates of 5–15% are realistic.

**4. HARO and journalist outreach.**
Respond to journalist queries for expert sources. This earns you mentions and links from media outlets that are actively looking for exactly your expertise. Tools like Qwoted and SourceBottle have expanded this opportunity beyond the original HARO platform.

What I no longer recommend: link exchanges, private blog networks, mass guest posting outreach, or any vendor offering links by the package.`,
  },
];
