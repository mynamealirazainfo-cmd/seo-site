import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaClock, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { fetchBlogs, SanityBlogPost } from '../lib/sanityApi';

/* Skeleton card */
function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#334155] flex flex-col animate-pulse">
      <div className="h-44 bg-[#E2E8F0] dark:bg-[#334155]" />
      <div className="p-6 space-y-3">
        <div className="h-3 bg-[#E2E8F0] dark:bg-[#334155] rounded w-1/2" />
        <div className="h-4 bg-[#E2E8F0] dark:bg-[#334155] rounded w-full" />
        <div className="h-4 bg-[#E2E8F0] dark:bg-[#334155] rounded w-3/4" />
        <div className="h-3 bg-[#E2E8F0] dark:bg-[#334155] rounded w-1/3" />
      </div>
    </div>
  );
}

export default function BlogPage() {
  const [posts, setPosts] = useState<SanityBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    fetchBlogs().then(data => {
      setPosts(data);
      setLoading(false);
    });
  }, []);

  const allCategories = ['All', ...Array.from(new Set(posts.map(p => p.category)))];

  const filtered = posts.filter(p => {
    const matchCat = category === 'All' || p.category === category;
    const matchQ = !query || p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.excerpt.toLowerCase().includes(query.toLowerCase()) ||
      p.tags.some(t => t.toLowerCase().includes(query.toLowerCase()));
    return matchCat && matchQ;
  });

  const featured = filtered[0];

  const fmtDate = (iso: string | null) => {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] transition-colors duration-300">

      {/* Hero */}
      <div className="bg-gradient-to-br from-[#6366F1] to-purple-600 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-3">The Blog</p>
          <h1 className="font-serif text-5xl font-extrabold text-white mb-4 leading-tight">
            SEO & Content Insights
          </h1>
          <p className="text-white/80 text-lg max-w-xl mx-auto mb-8">
            Actionable strategies, honest opinions, and real data from 5+ years of helping brands rank higher.
          </p>
          <div className="relative max-w-lg mx-auto">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" size={14} />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search articles…"
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white dark:bg-[#1E293B] text-[#334155] dark:text-white placeholder:text-[#94A3B8] text-sm focus:outline-none focus:ring-2 focus:ring-white/50 shadow-xl"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-16">

        {/* Loading skeletons */}
        {loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {!loading && (
          <>
            {/* Featured post */}
            {!query && category === 'All' && featured && (
              <div className="mb-14">
                <p className="text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-4">Featured Post</p>
                <Link
                  to={`/blog/${featured.slug}`}
                  className="group grid lg:grid-cols-2 gap-0 rounded-3xl overflow-hidden shadow-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:shadow-2xl transition-shadow duration-300"
                >
                  <div className={`h-64 lg:h-auto relative p-6 flex flex-col justify-end overflow-hidden ${featured.coverUrl ? '' : `bg-gradient-to-br ${featured.gradient}`}`}>
                    {featured.coverUrl
                      ? <img src={featured.coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
                      : <div className="absolute inset-0 bg-black/10" />}
                    <div className="relative z-10">
                      <span className="bg-white/20 text-white text-xs rounded-full px-3 py-1 font-medium backdrop-blur-sm">
                        {featured.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-8 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {featured.tags.slice(0, 3).map(t => (
                          <span key={t} className="text-[10px] font-semibold text-[#6366F1] bg-[#6366F1]/10 rounded-full px-2.5 py-0.5">{t}</span>
                        ))}
                      </div>
                      <h2 className="font-serif text-2xl font-bold text-[#0F172A] dark:text-white leading-snug mb-3 group-hover:text-[#6366F1] transition-colors">
                        {featured.title}
                      </h2>
                      <p className="text-[#334155] dark:text-[#94A3B8] text-sm leading-relaxed">{featured.excerpt}</p>
                    </div>
                    <div className="flex items-center justify-between mt-6">
                      <div className="flex items-center gap-2 text-[#94A3B8] text-xs">
                        <FaClock size={11} />
                        <span>{fmtDate(featured.publishedAt)}</span>
                      </div>
                      <span className="flex items-center gap-1.5 text-[#6366F1] text-sm font-semibold group-hover:gap-2.5 transition-all duration-200">
                        Read Article <FaArrowRight size={11} />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            )}

            {/* Category filters */}
            {allCategories.length > 1 && (
              <div className="flex flex-wrap gap-2 mb-10">
                {allCategories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 ${category === cat
                      ? 'bg-[#6366F1] text-white shadow-md'
                      : 'bg-white dark:bg-[#1E293B] text-[#334155] dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#6366F1] hover:text-[#6366F1]'
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Empty states */}
            {posts.length === 0 ? (
              <div className="text-center py-24">
                <p className="text-6xl mb-5">✍️</p>
                <h2 className="font-serif text-2xl font-bold text-[#0F172A] dark:text-white mb-3">No articles yet</h2>
                <p className="text-[#94A3B8] text-sm max-w-xs mx-auto">
                  Articles published from the admin panel will appear here.
                </p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-5xl mb-4">🔍</p>
                <p className="text-[#334155] dark:text-[#94A3B8] font-medium">No articles match your search.</p>
                <button onClick={() => { setQuery(''); setCategory('All'); }} className="mt-4 text-[#6366F1] text-sm font-semibold hover:underline">
                  Clear filters
                </button>
              </div>
            ) : (
              /* Posts grid */
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map(post => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.slug}`}
                    className="group bg-white dark:bg-[#1E293B] rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#334155] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                  >
                    <div className={`h-44 relative flex items-start p-4 shrink-0 overflow-hidden ${post.coverUrl ? '' : `bg-gradient-to-br ${post.gradient}`}`}>
                      {post.coverUrl && <img src={post.coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />}
                      <span className="relative z-10 bg-white/20 text-white text-xs rounded-full px-3 py-1 font-medium backdrop-blur-sm border border-white/20">
                        {post.category}
                      </span>
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {post.tags.slice(0, 2).map(t => (
                          <span key={t} className="text-[10px] font-semibold text-[#6366F1] bg-[#6366F1]/10 rounded-full px-2 py-0.5">{t}</span>
                        ))}
                      </div>
                      <h3 className="font-bold text-[#0F172A] dark:text-white text-base leading-snug mb-2 group-hover:text-[#6366F1] transition-colors flex-1">
                        {post.title}
                      </h3>
                      <div className="flex items-center gap-2 text-[#94A3B8] text-xs mb-3">
                        <FaClock size={10} />
                        <span>{fmtDate(post.publishedAt)}</span>
                      </div>
                      <p className="text-[#334155] dark:text-[#94A3B8] text-sm leading-relaxed line-clamp-2 mb-4">{post.excerpt}</p>
                      <span className="inline-flex items-center gap-1 text-[#6366F1] text-sm font-semibold group-hover:gap-2 transition-all duration-200">
                        Read Article →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}

        {/* Back to home */}
        <div className="mt-16 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-[#6366F1] font-semibold hover:gap-3 transition-all duration-200">
            <FaArrowLeft size={13} /> Back to Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
