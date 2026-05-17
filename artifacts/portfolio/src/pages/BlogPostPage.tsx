import { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FaArrowLeft, FaArrowRight, FaClock, FaTwitter, FaLinkedin,
  FaLink, FaCheck, FaHeart, FaRegHeart, FaBookmark, FaBell,
  FaEye, FaChevronRight, FaListUl, FaShareAlt,
} from 'react-icons/fa';
import { HiOutlineChevronUp } from 'react-icons/hi';
import { PortableText } from '@portabletext/react';
import Seo from '../components/Seo';
const profilePhoto = '/avatar_icon.jpg';

import { fetchBlogBySlug, fetchBlogs, SanityBlogPost } from '../lib/sanityApi';
interface TocItem { id: string; text: string; level: number; }

/* ─── Slugify heading text → id ─────────────────────────────── */
function slugify(text: string) {
  return text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim();
}

function getPtText(block: any) {
  if (!block || !Array.isArray(block.children)) return '';
  return block.children.map((c: any) => c.text || '').join('');
}

/* ─── Extract TOC from portable text ─────────────────────────────── */
function extractToc(pt: any): TocItem[] {
  if (!Array.isArray(pt)) return [];
  const toc: TocItem[] = [];
  for (const block of pt) {
    if (block._type === 'block' && /^h[123]$/.test(block.style)) {
      const text = block.children?.map((c: any) => c.text).join('') || '';
      toc.push({ id: slugify(text), text, level: parseInt(block.style[1]) });
    }
  }
  return toc;
}

/* ─── Reading Progress Bar ──────────────────────────────────── */
function ReadingProgressBar() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const top = el.scrollTop || document.body.scrollTop;
      const h = el.scrollHeight - el.clientHeight;
      setPct(h > 0 ? (top / h) * 100 : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-[3px] bg-transparent pointer-events-none">
      <div className="h-full bg-gradient-to-r from-[#6366F1] via-violet-500 to-pink-500 transition-[width] duration-100 ease-out shadow-[0_0_12px_rgba(99,102,241,0.7)]"
        style={{ width: `${pct}%` }} />
    </div>
  );
}

/* ─── Back to top button ────────────────────────────────────── */
function BackToTop() {
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const fn = () => setVis(window.scrollY > 600);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return (
    <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className={`fixed bottom-24 right-6 z-50 w-11 h-11 rounded-2xl bg-[#6366F1] text-white shadow-xl flex items-center justify-center transition-all duration-300 hover:bg-indigo-700 hover:scale-110 ${vis ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
      <HiOutlineChevronUp size={20} />
    </button>
  );
}

/* ─── Mobile floating share bar ─────────────────────────────── */
function MobileShareBar({ title, onCopy, copied }: { title: string; onCopy: () => void; copied: boolean }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const fn = () => setVisible(window.scrollY > 300);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  const tw = () => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(window.location.href)}`, '_blank');
  const li = () => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, '_blank');
  return (
    <div className={`lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-xl border-t border-[#E2E8F0] dark:border-[#1E293B] px-4 py-3 flex items-center justify-between transition-all duration-300 ${visible ? 'translate-y-0' : 'translate-y-full'}`}>
      <span className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] flex items-center gap-1.5"><FaShareAlt size={9} /> Share this article</span>
      <div className="flex items-center gap-2">
        {[{ icon: <FaTwitter size={13} />, action: tw, label: 'Twitter' }, { icon: <FaLinkedin size={13} />, action: li, label: 'LinkedIn' }].map(b => (
          <button key={b.label} onClick={b.action}
            className="w-9 h-9 rounded-xl bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#334155] dark:text-[#94A3B8] hover:bg-[#6366F1] hover:text-white hover:border-[#6366F1] transition-all duration-200">
            {b.icon}
          </button>
        ))}
        <button onClick={onCopy}
          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all duration-200 ${copied ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-[#F1F5F9] dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] text-[#334155] dark:text-[#94A3B8] hover:bg-[#6366F1] hover:text-white'}`}>
          {copied ? <FaCheck size={11} /> : <FaLink size={11} />}
        </button>
      </div>
    </div>
  );
}

/* ─── Like button ───────────────────────────────────────────── */
function LikeButton({ compact = false }: { compact?: boolean }) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(47);
  const [burst, setBurst] = useState(false);
  const handle = () => {
    if (liked) { setLiked(false); setCount(c => c - 1); return; }
    setLiked(true); setCount(c => c + 1); setBurst(true);
    setTimeout(() => setBurst(false), 600);
  };
  if (compact) return (
    <button onClick={handle}
      className={`flex flex-col items-center gap-1 transition-all duration-300 ${burst ? 'scale-125' : 'scale-100'}`}>
      {liked ? <FaHeart size={18} className="text-rose-500" /> : <FaRegHeart size={18} className="text-[#94A3B8] hover:text-rose-400 transition-colors" />}
      <span className={`text-[10px] font-bold ${liked ? 'text-rose-500' : 'text-[#94A3B8]'}`}>{count}</span>
    </button>
  );
  return (
    <button onClick={handle}
      className={`flex items-center gap-2.5 px-5 py-2.5 rounded-full border-2 font-semibold text-sm transition-all duration-300 ${liked ? 'bg-rose-50 dark:bg-rose-900/20 border-rose-400 text-rose-500' : 'border-[#E2E8F0] dark:border-[#334155] text-[#64748B] dark:text-[#94A3B8] hover:border-rose-300 hover:text-rose-500'} ${burst ? 'scale-110' : 'scale-100'}`}>
      {liked ? <FaHeart size={13} className="text-rose-500" /> : <FaRegHeart size={13} />}
      <span>{count} {liked ? 'Likes' : 'Like this'}</span>
    </button>
  );
}

/* ─── TOC Sidebar ───────────────────────────────────────────── */
function TableOfContents({ items, activeId }: { items: TocItem[]; activeId: string }) {
  if (!items.length) return null;
  return (
    <div className="bg-[#F8FAFC] dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A]">
        <FaListUl size={11} className="text-[#6366F1]" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#64748B] dark:text-[#94A3B8]">Table of Contents</span>
      </div>
      <nav className="p-3 space-y-0.5 max-h-[340px] overflow-y-auto scrollbar-hide">
        {items.map(item => (
          <a key={item.id} href={`#${item.id}`}
            onClick={e => { e.preventDefault(); document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
            className={`block rounded-lg px-3 py-1.5 text-xs leading-snug transition-all duration-200 cursor-pointer ${item.level === 1 ? 'font-semibold' : item.level === 2 ? 'pl-5 font-medium' : 'pl-7 font-normal'} ${activeId === item.id ? 'bg-[#6366F1]/10 text-[#6366F1] font-semibold border-l-2 border-[#6366F1]' : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white hover:bg-white dark:hover:bg-[#0F172A]/50'}`}>
            {item.text}
          </a>
        ))}
      </nav>
    </div>
  );
}

/* ─── Newsletter ─────────────────────────────────────────────── */
function NewsletterBox() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setBusy(true);
    try {
      await fetch('/api/newsletter/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
    } finally { setBusy(false); setDone(true); }
  };
  return (
    <div className="relative my-14 overflow-hidden rounded-3xl">
      <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1] via-violet-600 to-purple-700" />
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
      <div className="relative z-10 px-8 py-10">
        <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-5 border border-white/30">
          <FaBell className="text-white" size={18} />
        </div>
        <h3 className="text-white font-extrabold text-xl mb-2 leading-tight">Get weekly SEO insights</h3>
        <p className="text-white/75 text-sm mb-6 leading-relaxed max-w-md">
          Real strategies from 120+ campaigns. No fluff — just actionable tactics that move the needle. Join 2,400+ subscribers.
        </p>
        {done ? (
          <div className="flex items-center gap-3 bg-white/15 backdrop-blur-sm rounded-2xl px-5 py-3 border border-white/20 w-fit">
            <div className="w-6 h-6 rounded-full bg-emerald-400 flex items-center justify-center shrink-0"><FaCheck size={10} className="text-white" /></div>
            <span className="text-white font-semibold text-sm">You're in — talk soon!</span>
          </div>
        ) : (
          <form onSubmit={submit} className="flex gap-3 flex-wrap max-w-lg">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" required
              className="flex-1 min-w-[200px] px-5 py-3 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 text-white placeholder:text-white/50 text-sm focus:outline-none focus:ring-2 focus:ring-white/40 focus:bg-white/20" />
            <button type="submit" disabled={busy}
              className="px-6 py-3 bg-white text-[#6366F1] rounded-2xl text-sm font-bold hover:bg-[#F0F0FF] transition-all duration-200 disabled:opacity-60 whitespace-nowrap shadow-lg hover:scale-105 active:scale-95">
              {busy ? 'Joining…' : 'Subscribe Free →'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ─── Skeleton ───────────────────────────────────────────────── */
function Skeleton() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0F172A]">
      <div className="h-72 bg-gradient-to-br from-indigo-400 to-purple-500 animate-pulse" />
      <div className="max-w-4xl mx-auto px-6 py-12 space-y-4 animate-pulse">
        {[100, 85, 70, 95, 60, 80, 55, 75, 50].map((w, i) => (
          <div key={i} style={{ width: `${w}%` }} className="h-4 bg-[#E2E8F0] dark:bg-[#1E293B] rounded-full" />
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   Main Component
══════════════════════════════════════════════════════════════ */
export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<SanityBlogPost | null>(null);
  const [allPosts, setAllPosts] = useState<Omit<SanityBlogPost, 'body'>[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeId, setActiveId] = useState('');
  const [cmsPhoto, setCmsPhoto] = useState<string | null>(null);
  const articleRef = useRef<HTMLElement>(null);

  const copy = useCallback(() => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true); setTimeout(() => setCopied(false), 2500);
  }, []);

  /* fetch post + all posts + CMS photo */
  useEffect(() => {
    setLoading(true); setNotFound(false); setPost(null); setActiveId('');

    Promise.all([fetchBlogBySlug(slug || ''), fetchBlogs()]).then(([p, all]) => {
      if (!p) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setPost(p);
      setAllPosts(all);
      setLoading(false);
    });
  }, [slug]);

  /* Scroll-spy using IntersectionObserver */
  useEffect(() => {
    if (!post) return;
    const headings = document.querySelectorAll('article h1[id], article h2[id], article h3[id]');
    if (!headings.length) return;
    const obs = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting);
      if (visible.length) setActiveId(visible[0].target.id);
    }, { rootMargin: '-80px 0px -60% 0px', threshold: 0 });
    headings.forEach(h => obs.observe(h));
    return () => obs.disconnect();
  }, [post]);

  if (loading) return <Skeleton />;
  if (notFound || !post) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 bg-[#F8FAFC] dark:bg-[#0F172A]">
      <div className="w-20 h-20 rounded-3xl bg-[#6366F1]/10 flex items-center justify-center text-4xl">📄</div>
      <h1 className="font-bold text-2xl text-[#0F172A] dark:text-white">Article not found</h1>
      <p className="text-[#64748B] text-sm">This post may have been moved or deleted.</p>
      <Link to="/blog" className="mt-2 px-6 py-2.5 bg-[#6366F1] text-white rounded-full text-sm font-semibold hover:bg-indigo-700 transition-colors">← Back to Blog</Link>
    </div>
  );

  const toc = extractToc(post.body);
  const postIndex = allPosts.findIndex(p => p.slug === slug);
  const prevPost = postIndex > 0 ? allPosts[postIndex - 1] : null;
  const nextPost = postIndex < allPosts.length - 1 ? allPosts[postIndex + 1] : null;
  const related = allPosts.filter(p => p.slug !== slug && (p.category === post.category || p.tags.some(t => post.tags.includes(t)))).slice(0, 3);
  const plainText = Array.isArray(post.body) ? post.body.map((b: any) => b.children?.map((c: any) => c.text).join('')).join(' ') : '';
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));
  const pubDate = post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '';
  const seoTitle = post.title;
  const seoDesc = post.excerpt;
  const shareTwitter = () => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(window.location.href)}`, '_blank');
  const shareLinkedIn = () => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, '_blank');

  /* Custom heading renderer — adds id for TOC scroll-spy */
  const headingRenderer = (level: number) => {
    const Tag: any = `h${level}`;
    return ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => {
      const text = String(children ?? '').replace(/\*\*|__|`/g, '');
      const id = slugify(text);
      return <Tag id={id} {...props}>{children}</Tag>;
    };
  };

  return (
    <>
      <Seo
        title={`${post.title} | Ali Raza`}
        description={post.excerpt}
        type="article"
        image={cmsPhoto || profilePhoto}
        publishedAt={post.publishedAt || undefined}
        modifiedAt={post.createdAt}
        authorName="Ali Raza"
        schemaType="Article"
      />
      <main className="bg-[#F8FAFC] dark:bg-[#0F172A] min-h-screen pb-20 transition-colors duration-300 relative">

        <ReadingProgressBar />
        <BackToTop />
        <MobileShareBar title={post.title} onCopy={copy} copied={copied} />

        <div className="min-h-screen bg-white dark:bg-[#0F172A] transition-colors duration-300">

          {/* ══ HERO ══════════════════════════════════════════════ */}
          <div className={`relative pt-14 pb-20 overflow-hidden ${post.coverUrl ? 'bg-[#050B18]' : `bg-gradient-to-br ${post.gradient}`}`}
            style={{ minHeight: 420 }}>
            {post.coverUrl ? (
              <>
                <img src={post.coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25 scale-105" style={{ filter: 'blur(2px)' }} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050B18] via-[#050B18]/75 to-[#050B18]/30" />
              </>
            ) : (
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 70% 30%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
            )}

            <div className="relative z-10 max-w-5xl mx-auto px-6">
              {/* Breadcrumb */}
              <nav className="flex items-center gap-1.5 text-white/50 text-xs mb-10" aria-label="Breadcrumb">
                <Link to="/" className="hover:text-white transition-colors">Home</Link>
                <FaChevronRight size={7} />
                <Link to="/blog" className="hover:text-white transition-colors">Blog</Link>
                <FaChevronRight size={7} />
                <span className="text-white/80 line-clamp-1 max-w-[200px]">{post.title}</span>
              </nav>

              {/* Category + Tags */}
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="bg-[#6366F1] text-white text-[11px] rounded-full px-3.5 py-1.5 font-bold uppercase tracking-wide shadow-lg">{post.category}</span>
                {post.tags.slice(0, 4).map(t => (
                  <span key={t} className="bg-white/12 text-white/85 text-[11px] rounded-full px-3 py-1.5 font-medium backdrop-blur-sm border border-white/15">{t}</span>
                ))}
              </div>

              {/* Title */}
              <h1 className="text-4xl md:text-[3.2rem] font-extrabold text-white leading-[1.1] mb-5 max-w-3xl tracking-tight"
                style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
                {post.title}
              </h1>

              {/* Excerpt */}
              <p className="text-white/70 text-[1.05rem] leading-relaxed mb-8 max-w-2xl">{post.excerpt}</p>

              {/* Meta row */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                {/* Author */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-white/30 shrink-0">
                    <img src={cmsPhoto || profilePhoto} alt="Ali Raza" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm leading-none">Ali Raza</p>
                    <p className="text-white/50 text-[10px] mt-0.5">SEO Expert & Content Writer</p>
                  </div>
                </div>
                <div className="w-px h-8 bg-white/20 hidden sm:block" />
                <div className="flex items-center gap-4 text-white/60 text-xs">
                  {pubDate && <span className="flex items-center gap-1.5"><FaClock size={10} />{pubDate}</span>}
                  <span className="flex items-center gap-1.5"><FaEye size={10} />{readTime} min read</span>
                  <span>{wordCount.toLocaleString()} words</span>
                </div>
              </div>
            </div>
          </div>

          {/* ══ CONTENT AREA ══════════════════════════════════════ */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 pb-32 lg:pb-14">
            <div className="grid lg:grid-cols-[52px_1fr_280px] gap-8 xl:gap-12 items-start">

              {/* ── Left: sticky vertical share sidebar ── */}
              <aside className="hidden lg:flex flex-col items-center gap-3 sticky top-28">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#CBD5E1] [writing-mode:vertical-lr] rotate-180 select-none mb-1">Share</p>
                {[
                  { icon: <FaTwitter size={14} />, label: 'Twitter', action: shareTwitter, color: 'hover:bg-sky-500' },
                  { icon: <FaLinkedin size={14} />, label: 'LinkedIn', action: shareLinkedIn, color: 'hover:bg-blue-600' },
                ].map(b => (
                  <button key={b.label} onClick={b.action} aria-label={`Share on ${b.label}`}
                    className={`w-10 h-10 rounded-xl bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] ${b.color} hover:text-white hover:border-transparent transition-all duration-200`}>
                    {b.icon}
                  </button>
                ))}
                <button onClick={copy} aria-label={copied ? 'Copied!' : 'Copy link'}
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-300 ${copied ? 'bg-emerald-500 text-white border-emerald-500 scale-110' : 'bg-[#F1F5F9] dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] text-[#64748B] dark:text-[#94A3B8] hover:bg-[#6366F1] hover:text-white hover:border-[#6366F1]'}`}>
                  {copied ? <FaCheck size={12} /> : <FaLink size={12} />}
                </button>
                <button onClick={() => setBookmarked(b => !b)} aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark'}
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-200 ${bookmarked ? 'bg-amber-400 text-white border-amber-400 scale-110' : 'bg-[#F1F5F9] dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] text-[#64748B] dark:text-[#94A3B8] hover:bg-amber-400 hover:text-white hover:border-amber-400'}`}>
                  <FaBookmark size={12} />
                </button>
                <div className="w-px h-6 bg-[#E2E8F0] dark:bg-[#334155]" />
                <LikeButton compact />
              </aside>

              {/* ── Center: article body ── */}
              <article ref={articleRef} className="min-w-0">

                {/* Key Takeaways */}
                {post.keyTakeaways.length > 0 && (
                  <div className="mb-10 relative overflow-hidden rounded-2xl border border-[#6366F1]/20 bg-gradient-to-br from-[#6366F1]/6 via-violet-50/40 to-purple-50/30 dark:from-[#6366F1]/10 dark:via-[#1E293B]/50 dark:to-[#1E293B]">
                    <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-[#6366F1]/5 -translate-y-1/2 translate-x-1/2" />
                    <div className="relative z-10 p-7">
                      <div className="flex items-center gap-3 mb-5">
                        <div className="w-8 h-8 rounded-xl bg-[#6366F1] flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40">
                          <FaCheck size={13} className="text-white" />
                        </div>
                        <div>
                          <h2 className="font-extrabold text-[#0F172A] dark:text-white text-sm uppercase tracking-wide leading-none">Key Takeaways</h2>
                          <p className="text-[10px] text-[#94A3B8] mt-0.5">What you'll learn from this article</p>
                        </div>
                      </div>
                      <ul className="space-y-3">
                        {post.keyTakeaways.map((t, i) => (
                          <li key={i} className="flex items-start gap-3.5">
                            <span className="mt-0.5 w-5 h-5 rounded-full bg-[#6366F1] flex items-center justify-center shrink-0 text-white text-[9px] font-black">{i + 1}</span>
                            <span className="text-[#334155] dark:text-[#CBD5E1] text-sm leading-relaxed">{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Markdown body */}
                <div className="prose prose-base dark:prose-invert max-w-none
                prose-headings:scroll-mt-24
                prose-h1:text-2xl prose-h1:font-extrabold prose-h1:text-[#0F172A] dark:prose-h1:text-white prose-h1:mt-12 prose-h1:mb-5 prose-h1:pb-3 prose-h1:border-b prose-h1:border-[#E2E8F0] dark:prose-h1:border-[#1E293B]
                prose-h2:text-xl prose-h2:font-bold prose-h2:text-[#0F172A] dark:prose-h2:text-white prose-h2:mt-12 prose-h2:mb-4 prose-h2:flex prose-h2:items-center prose-h2:gap-3
                before:prose-h2:content-[''] before:prose-h2:block before:prose-h2:w-1 before:prose-h2:h-6 before:prose-h2:rounded-full before:prose-h2:bg-[#6366F1] before:prose-h2:shrink-0
                prose-h3:text-base prose-h3:font-bold prose-h3:text-[#0F172A] dark:prose-h3:text-white prose-h3:mt-8 prose-h3:mb-3
                prose-p:text-[#374151] dark:prose-p:text-[#94A3B8] prose-p:leading-[1.9] prose-p:text-[15.5px] prose-p:mb-5
                prose-a:text-[#6366F1] prose-a:font-semibold prose-a:no-underline prose-a:border-b prose-a:border-[#6366F1]/30 hover:prose-a:border-[#6366F1]
                prose-strong:text-[#0F172A] dark:prose-strong:text-white prose-strong:font-bold
                prose-em:text-[#6366F1] prose-em:not-italic prose-em:font-semibold
                prose-blockquote:not-italic prose-blockquote:bg-gradient-to-r prose-blockquote:from-[#6366F1]/8 prose-blockquote:to-transparent prose-blockquote:border-l-4 prose-blockquote:border-[#6366F1] prose-blockquote:rounded-r-xl prose-blockquote:px-6 prose-blockquote:py-4 prose-blockquote:my-8
                prose-blockquote:text-[#334155] dark:prose-blockquote:text-[#94A3B8] prose-blockquote:text-base prose-blockquote:leading-relaxed
                prose-code:text-[#6366F1] prose-code:bg-[#6366F1]/8 prose-code:px-2 prose-code:py-0.5 prose-code:rounded-lg prose-code:text-[13px] prose-code:font-mono prose-code:before:content-none prose-code:after:content-none prose-code:border prose-code:border-[#6366F1]/15
                prose-pre:bg-[#0D1117] dark:prose-pre:bg-[#0D1117] prose-pre:rounded-2xl prose-pre:border prose-pre:border-[#21262D] prose-pre:shadow-xl prose-pre:my-8
                prose-pre:text-[#E6EDF3] prose-pre:text-[13px]
                prose-ul:space-y-1.5 prose-ol:space-y-1.5
                prose-li:text-[#374151] dark:prose-li:text-[#94A3B8] prose-li:leading-relaxed prose-li:text-[15px]
                prose-img:rounded-2xl prose-img:shadow-xl prose-img:my-8
                prose-hr:border-[#E2E8F0] dark:prose-hr:border-[#1E293B] prose-hr:my-12
                prose-table:text-sm
                prose-th:bg-[#F1F5F9] dark:prose-th:bg-[#1E293B] prose-th:text-[#0F172A] dark:prose-th:text-white prose-th:font-bold
                prose-td:text-[#374151] dark:prose-td:text-[#94A3B8]">
                  <PortableText
                    value={post.body}
                    components={{
                      block: {
                        h1: ({ value, children }) => <h1 id={slugify(getPtText(value))}>{children}</h1>,
                        h2: ({ value, children }) => <h2 id={slugify(getPtText(value))}>{children}</h2>,
                        h3: ({ value, children }) => <h3 id={slugify(getPtText(value))}>{children}</h3>,
                      }
                    }}
                  />
                </div>

                {/* Newsletter */}
                <NewsletterBox />

                {/* Tags + engagement footer */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-8 pb-6 border-t border-[#E2E8F0] dark:border-[#1E293B]">
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map(t => (
                      <span key={t} className="text-xs font-semibold text-[#6366F1] bg-[#6366F1]/8 rounded-full px-3.5 py-1.5 border border-[#6366F1]/15 hover:bg-[#6366F1]/15 transition-colors cursor-default">#{t}</span>
                    ))}
                  </div>
                  <LikeButton />
                </div>

                {/* Author card */}
                <div className="mt-8 rounded-3xl overflow-hidden border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#1E293B]">
                  <div className="h-2 bg-gradient-to-r from-[#6366F1] via-violet-500 to-purple-500" />
                  <div className="p-7 flex gap-5 items-start">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden ring-4 ring-[#6366F1]/20 shrink-0 shadow-lg">
                      {cmsPhoto
                        ? <img src={cmsPhoto} alt="Ali Raza" className="w-full h-full object-cover" />
                        : <div className="w-full h-full bg-gradient-to-br from-[#6366F1] to-purple-500 flex items-center justify-center text-white text-2xl font-extrabold">A</div>
                      }
                    </div>
                    <div className="flex-1">
                      <p className="font-extrabold text-[#0F172A] dark:text-white text-base mb-0.5">Ali Raza</p>
                      <p className="text-xs text-[#6366F1] font-bold mb-3">SEO Expert & Professional Content Writer · 5+ Years</p>
                      <p className="text-[#334155] dark:text-[#94A3B8] text-sm leading-relaxed mb-4">
                        I help brands rank higher on Google and grow organic traffic through data-led SEO strategy and compelling content. 120+ projects delivered. 80+ happy clients across 15+ industries.
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <Link to="/#about" className="px-4 py-2 bg-[#6366F1] text-white rounded-full text-xs font-bold hover:bg-indigo-700 transition-colors">View Full Bio</Link>
                        <Link to="/#contact" className="px-4 py-2 border-2 border-[#6366F1] text-[#6366F1] rounded-full text-xs font-bold hover:bg-[#6366F1] hover:text-white transition-all">Hire Ali →</Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Prev / Next */}
                {(prevPost || nextPost) && (
                  <div className="mt-10 grid sm:grid-cols-2 gap-4">
                    {prevPost ? (
                      <Link to={`/blog/${prevPost.slug}`}
                        className="group relative overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B] p-5 hover:border-[#6366F1] hover:shadow-lg transition-all duration-300">
                        <div className="flex items-center gap-1.5 text-[#94A3B8] text-[9px] font-black uppercase tracking-[0.2em] mb-3">
                          <FaArrowLeft size={7} /> Previous Article
                        </div>
                        <div className={`w-full h-1.5 rounded-full bg-gradient-to-r ${prevPost.gradient} mb-3 opacity-70`} />
                        <p className="font-bold text-[#0F172A] dark:text-white text-sm leading-snug group-hover:text-[#6366F1] transition-colors line-clamp-2">{prevPost.title}</p>
                        <span className="text-[10px] text-[#94A3B8] mt-1.5 block">{prevPost.category}</span>
                      </Link>
                    ) : <div />}
                    {nextPost ? (
                      <Link to={`/blog/${nextPost.slug}`}
                        className="group relative overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B] p-5 hover:border-[#6366F1] hover:shadow-lg transition-all duration-300 text-right">
                        <div className="flex items-center justify-end gap-1.5 text-[#94A3B8] text-[9px] font-black uppercase tracking-[0.2em] mb-3">
                          Next Article <FaArrowRight size={7} />
                        </div>
                        <div className={`w-full h-1.5 rounded-full bg-gradient-to-r ${nextPost.gradient} mb-3 opacity-70`} />
                        <p className="font-bold text-[#0F172A] dark:text-white text-sm leading-snug group-hover:text-[#6366F1] transition-colors line-clamp-2">{nextPost.title}</p>
                        <span className="text-[10px] text-[#94A3B8] mt-1.5 block">{nextPost.category}</span>
                      </Link>
                    ) : <div />}
                  </div>
                )}

                {/* Related posts */}
                {related.length > 0 && (
                  <div className="mt-14">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="flex-1 h-px bg-[#E2E8F0] dark:bg-[#1E293B]" />
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#94A3B8] whitespace-nowrap">Related Articles</p>
                      <div className="flex-1 h-px bg-[#E2E8F0] dark:bg-[#1E293B]" />
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {related.map(r => (
                        <Link key={r.slug} to={`/blog/${r.slug}`}
                          className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#6366F1] hover:shadow-lg transition-all duration-300 bg-[#F8FAFC] dark:bg-[#1E293B]">
                          <div className={`h-24 bg-gradient-to-br ${r.gradient} relative overflow-hidden`}>
                            {r.coverUrl && <img src={r.coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />}
                            <div className="absolute bottom-2.5 left-3">
                              <span className="bg-white/25 backdrop-blur-sm text-white text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border border-white/20">{r.category}</span>
                            </div>
                          </div>
                          <div className="p-4">
                            <p className="font-bold text-[#0F172A] dark:text-white text-sm leading-snug group-hover:text-[#6366F1] transition-colors line-clamp-2">{r.title}</p>
                            <p className="text-[#94A3B8] text-xs mt-2 line-clamp-2 leading-relaxed">{r.excerpt}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </article>

              {/* ── Right: TOC + Hire sidebar ── */}
              <aside className="hidden lg:block">
                <div className="sticky top-28 space-y-5">

                  {/* Table of Contents */}
                  {toc.length > 0 && <TableOfContents items={toc} activeId={activeId} />}

                  {/* Reading stats */}
                  <div className="bg-[#F8FAFC] dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-4">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#94A3B8] mb-3">Article Info</p>
                    <div className="space-y-2.5">
                      {[
                        { label: 'Read time', val: `${readTime} min` },
                        { label: 'Word count', val: wordCount.toLocaleString() },
                        { label: 'Category', val: post.category },
                        ...(pubDate ? [{ label: 'Published', val: pubDate }] : []),
                      ].map(row => (
                        <div key={row.label} className="flex items-center justify-between">
                          <span className="text-[11px] text-[#94A3B8]">{row.label}</span>
                          <span className="text-[11px] font-semibold text-[#0F172A] dark:text-white">{row.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hire card */}
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#6366F1] via-violet-600 to-purple-700 p-5">
                    <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/10 -translate-y-8 translate-x-8" />
                    <div className="relative z-10">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3 border border-white/25">
                        <img src={cmsPhoto || profilePhoto} alt="Ali Raza" className="w-full h-full object-cover rounded-xl" />
                      </div>
                      <p className="text-white font-extrabold text-sm mb-1 leading-tight">Need SEO help?</p>
                      <p className="text-white/70 text-[11px] mb-4 leading-relaxed">Projects kick off within 5 business days. 120+ brands served.</p>
                      <Link to="/#contact"
                        className="block w-full bg-white text-[#6366F1] py-2.5 rounded-xl text-xs font-extrabold text-center hover:bg-[#F0F0FF] transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5">
                        Get in Touch →
                      </Link>
                      <p className="text-center text-white/40 text-[9px] mt-2">Free 30-min strategy call</p>
                    </div>
                  </div>

                  {/* Tags cloud */}
                  {post.tags.length > 0 && (
                    <div className="bg-[#F8FAFC] dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-4">
                      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#94A3B8] mb-3">Tags</p>
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.map(t => (
                          <span key={t} className="text-[10px] font-semibold text-[#6366F1] bg-[#6366F1]/8 rounded-full px-2.5 py-1 border border-[#6366F1]/15">#{t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
