import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaClock } from 'react-icons/fa';
import { fetchBlogs, SanityBlogPost } from '../lib/sanityApi';

/* Skeleton card */
function SkeletonCard({ index }: { index: number }) {
  return (
    <div
      className="bg-white dark:bg-[#1E293B] rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#334155] flex flex-col animate-pulse"
      data-aos="fade-up"
      data-aos-delay={index * 100}
    >
      <div className="h-48 bg-[#E2E8F0] dark:bg-[#334155] shrink-0" />
      <div className="p-6 flex flex-col flex-1 space-y-3">
        <div className="h-3 bg-[#E2E8F0] dark:bg-[#334155] rounded w-1/4 mb-2" />
        <div className="h-5 bg-[#E2E8F0] dark:bg-[#334155] rounded w-full" />
        <div className="h-5 bg-[#E2E8F0] dark:bg-[#334155] rounded w-5/6" />
        <div className="h-3 bg-[#E2E8F0] dark:bg-[#334155] rounded w-1/3 mt-3 mb-2" />
        <div className="h-4 bg-[#E2E8F0] dark:bg-[#334155] rounded w-full" />
        <div className="h-4 bg-[#E2E8F0] dark:bg-[#334155] rounded w-3/4" />
      </div>
    </div>
  );
}

export default function Blog() {
  const [posts, setPosts] = useState<SanityBlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogs().then(data => {
      // Only keep the most recent three inside the homepage
      setPosts(data.slice(0, 3));
      setLoading(false);
    });
  }, []);

  const fmtDate = (iso: string | null) => {
    if (!iso) return 'Draft';
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <section id="blog" className="py-24 bg-[#F8FAFC] dark:bg-[#1E293B] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6">

        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4" data-aos="fade-up" data-aos-duration="700">
          <div>
            <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">From the Blog</p>
            <h2 className="font-serif text-4xl font-bold text-[#0F172A] dark:text-white">
              Insights on SEO &amp; Content Marketing
            </h2>
          </div>
          <Link
            to="/blog"
            className="text-[#6366F1] font-medium hover:underline whitespace-nowrap text-sm"
            aria-label="View all blog posts"
          >
            View All Posts →
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} index={i} />)
          ) : posts.length === 0 ? (
            <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-12">
              <p className="text-[#334155] dark:text-[#94A3B8]">No blogs published yet.</p>
            </div>
          ) : (
            posts.map((post, index) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="group bg-white dark:bg-[#0F172A] rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-[#E2E8F0] dark:border-[#334155] flex flex-col"
                data-aos="fade-up"
                data-aos-delay={index * 100}
                data-testid={`card-blog-${post.id}`}
              >
                <div className={`h-48 bg-gradient-to-br ${post.gradient} relative flex items-end p-5 shrink-0 overflow-hidden`}>
                  {post.coverUrl && <img src={post.coverUrl} alt="Cover" className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-50" />}
                  <span className="relative z-10 bg-white/20 text-white text-xs rounded-full px-3 py-1 font-medium backdrop-blur-sm shadow-sm border border-white/20">
                    {post.category}
                  </span>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {post.tags.slice(0, 2).map(t => (
                      <span key={t} className="text-[10px] font-semibold text-[#6366F1] bg-[#6366F1]/10 rounded-full px-2 py-0.5">{t}</span>
                    ))}
                  </div>
                  <h3 className="font-bold text-[#0F172A] dark:text-white text-base leading-snug group-hover:text-[#6366F1] transition-colors flex-1 mb-2">
                    {post.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[#94A3B8] text-xs mb-3">
                    <FaClock size={10} />
                    <span>
                      {fmtDate(post.publishedAt)}
                    </span>
                  </div>
                  <p className="text-[#334155] dark:text-[#94A3B8] text-sm leading-relaxed line-clamp-2 mb-4">
                    {post.excerpt}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[#6366F1] font-semibold text-sm group-hover:gap-2 transition-all duration-200">
                    Read Article &rarr;
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
