import { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FaPlus, FaEdit, FaTrash, FaClock, FaEye, FaCode, FaBold, FaItalic, FaLink, FaListUl, FaListOl, FaQuoteRight, FaHeading } from 'react-icons/fa';

/* ─── Types ──────────────────────────────────────────────────── */
interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverUrl: string | null;
  gradient: string;
  category: string;
  tags: string[];
  keyTakeaways: string[];
  status: 'draft' | 'published';
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

type EditorMode = 'list' | 'edit';

/* ─── Shared styles ──────────────────────────────────────────── */
const inputCls    = 'w-full bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] rounded-xl px-4 py-2.5 text-sm text-[#334155] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 transition-all';
const labelCls    = 'block text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-1.5';

/* ─── Auto-slug helper ──────────────────────────────────────── */
function slugify(t: string) {
  return t.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 80);
}

/* ─── Gradient picker ──────────────────────────────────────── */
const GRADIENTS = [
  'from-indigo-400 to-purple-500',
  'from-blue-400 to-cyan-500',
  'from-emerald-400 to-teal-500',
  'from-rose-400 to-pink-500',
  'from-amber-400 to-orange-500',
  'from-violet-500 to-fuchsia-500',
  'from-sky-400 to-blue-600',
  'from-green-400 to-emerald-600',
];

/* ─── Cover image drop zone (reuses upload API) ─────────────── */
function CoverImageField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [dragging,  setDragging]  = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error,     setError]     = useState('');
  const ref = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    if (!file.type.startsWith('image/')) { setError('Images only.'); return; }
    if (file.size > 5 * 1024 * 1024)    { setError('Max 5 MB.'); return; }
    setUploading(true); setError('');
    const fd = new FormData(); fd.append('image', file);
    try {
      const res  = await fetch('/api/admin/upload', { method: 'POST', credentials: 'include', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onChange(data.url);
    } catch (e) { setError(e instanceof Error ? e.message : 'Upload failed'); }
    finally { setUploading(false); }
  };

  return (
    <div>
      <label className={labelCls}>Cover Image</label>
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) upload(f); }}
        onClick={() => !uploading && ref.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all overflow-hidden ${dragging ? 'border-[#6366F1] bg-[#6366F1]/5 scale-[1.01]' : 'border-[#E2E8F0] dark:border-[#334155] hover:border-[#6366F1]/50'}`}
      >
        {value ? (
          <div className="relative h-36">
            <img src={value} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <p className="text-white text-xs font-bold">Click or drop to replace</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            {uploading ? (
              <svg className="animate-spin w-6 h-6 text-[#6366F1] mb-2" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-[#6366F1]/10 flex items-center justify-center mb-2">
                <svg className="w-5 h-5 text-[#6366F1]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
            <p className="text-sm font-semibold text-[#334155] dark:text-white mb-0.5">{dragging ? 'Drop here!' : 'Drag & drop or click to upload'}</p>
            <p className="text-xs text-[#94A3B8]">JPG, PNG, WebP · max 5 MB</p>
          </div>
        )}
      </div>
      {value && (
        <div className="flex gap-2 mt-2">
          <input type="url" value={value} onChange={e => onChange(e.target.value)} className={inputCls + ' text-xs flex-1'} placeholder="https://…" />
          <button onClick={e => { e.stopPropagation(); onChange(''); }} className="text-xs text-red-400 hover:text-red-600 font-bold px-2">Remove</button>
        </div>
      )}
      {!value && (
        <input type="url" value={value} onChange={e => onChange(e.target.value)} className={inputCls + ' text-xs mt-2'} placeholder="Or paste image URL…" onClick={e => e.stopPropagation()} />
      )}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ''; }} />
    </div>
  );
}

/* ─── Markdown toolbar ─────────────────────────────────────── */
function MdToolbar({ textareaRef, value, onChange }: { textareaRef: React.RefObject<HTMLTextAreaElement | null>; value: string; onChange: (v: string) => void }) {
  const wrap = (before: string, after = before, placeholder = 'text') => {
    const el = textareaRef.current; if (!el) return;
    const s = el.selectionStart, e = el.selectionEnd;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    onChange(next);
    setTimeout(() => { el.focus(); el.setSelectionRange(s + before.length, s + before.length + sel.length); }, 0);
  };
  const insertLine = (prefix: string) => {
    const el = textareaRef.current; if (!el) return;
    const s = el.selectionStart;
    const lineStart = value.lastIndexOf('\n', s - 1) + 1;
    const next = value.slice(0, lineStart) + prefix + value.slice(lineStart);
    onChange(next);
    setTimeout(() => { el.focus(); el.setSelectionRange(lineStart + prefix.length, lineStart + prefix.length); }, 0);
  };

  const tools = [
    { icon: <FaBold size={11} />, title: 'Bold', action: () => wrap('**', '**') },
    { icon: <FaItalic size={11} />, title: 'Italic', action: () => wrap('*', '*') },
    { icon: <FaHeading size={11} />, title: 'Heading', action: () => insertLine('## ') },
    { icon: <FaListUl size={11} />, title: 'Bullet list', action: () => insertLine('- ') },
    { icon: <FaListOl size={11} />, title: 'Numbered list', action: () => insertLine('1. ') },
    { icon: <FaQuoteRight size={11} />, title: 'Quote', action: () => insertLine('> ') },
    { icon: <FaLink size={11} />, title: 'Link', action: () => wrap('[', '](https://)', 'link text') },
    { icon: <FaCode size={11} />, title: 'Inline code', action: () => wrap('`', '`', 'code') },
  ];

  return (
    <div className="flex items-center gap-0.5 flex-wrap">
      {tools.map(t => (
        <button key={t.title} type="button" title={t.title} onClick={t.action}
          className="w-7 h-7 rounded-lg text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/10 flex items-center justify-center transition">
          {t.icon}
        </button>
      ))}
    </div>
  );
}

/* ─── Blank post template ────────────────────────────────────── */
function blank(): Partial<BlogPost> {
  return {
    title: '', slug: '', excerpt: '', body: '', coverUrl: '',
    gradient: GRADIENTS[0], category: 'SEO', tags: [], keyTakeaways: [],
    status: 'draft', seoTitle: '', seoDescription: '',
  };
}

/* ─── Post Editor ────────────────────────────────────────────── */
function PostEditor({ initial, onSave, onCancel }: {
  initial: Partial<BlogPost>;
  onSave: (post: BlogPost) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<Partial<BlogPost>>(initial);
  const [saving, setSaving]   = useState(false);
  const [error,  setError]    = useState('');
  const [preview, setPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<'content'|'seo'|'cover'>('content');
  const [tagInput, setTagInput]   = useState('');
  const [ktInput,  setKtInput]    = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const set = (k: keyof BlogPost) => (v: unknown) => setForm(f => ({ ...f, [k]: v }));

  // Auto-slug from title only when creating new
  useEffect(() => {
    if (!initial.id && form.title && !form.slug) {
      set('slug')(slugify(form.title));
    }
  }, [form.title]);

  const save = async () => {
    if (!form.title?.trim()) { setError('Title is required.'); return; }
    setSaving(true); setError('');
    try {
      const isNew = !initial.id;
      const url   = isNew ? '/api/admin/blog' : `/api/admin/blog/${initial.id}`;
      const res   = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          slug:    form.slug?.trim() || slugify(form.title ?? ''),
          tags:    form.tags ?? [],
          keyTakeaways: form.keyTakeaways ?? [],
          coverUrl: form.coverUrl || null,
          seoTitle: form.seoTitle || null,
          seoDescription: form.seoDescription || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Save failed');
      onSave(data);
    } catch (e) { setError(e instanceof Error ? e.message : 'Save failed'); }
    finally { setSaving(false); }
  };

  const addTag = () => {
    const t = tagInput.trim(); if (!t) return;
    set('tags')([...(form.tags ?? []), t]);
    setTagInput('');
  };
  const removeTag = (i: number) => set('tags')((form.tags ?? []).filter((_, idx) => idx !== i));

  const addKt = () => {
    const t = ktInput.trim(); if (!t) return;
    set('keyTakeaways')([...(form.keyTakeaways ?? []), t]);
    setKtInput('');
  };
  const removeKt = (i: number) => set('keyTakeaways')((form.keyTakeaways ?? []).filter((_, idx) => idx !== i));

  const wordCount = (form.body ?? '').trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-0">
      {/* Toolbar header */}
      <div className="flex items-center justify-between mb-5 gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <button onClick={onCancel} className="text-[#94A3B8] hover:text-[#334155] dark:hover:text-white text-sm font-bold flex items-center gap-1 transition">
            ← Back
          </button>
          <div className="flex bg-[#F1F5F9] dark:bg-[#0F172A] rounded-xl p-1 gap-1">
            {(['content','cover','seo'] as const).map(t => (
              <button key={t} onClick={() => setActiveTab(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition ${activeTab === t ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-white shadow-sm' : 'text-[#94A3B8] hover:text-[#334155] dark:hover:text-white'}`}>
                {t === 'content' ? 'Content' : t === 'cover' ? 'Cover & Style' : 'SEO'}
              </button>
            ))}
          </div>
          {/* Status toggle */}
          <button
            onClick={() => set('status')(form.status === 'published' ? 'draft' : 'published')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${form.status === 'published' ? 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400' : 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400'}`}>
            {form.status === 'published' ? '✓ Published' : '○ Draft'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          {error && <p className="text-red-500 text-xs">{error}</p>}
          <button onClick={save} disabled={saving}
            className="bg-[#6366F1] text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-indigo-700 transition disabled:opacity-60 flex items-center gap-2">
            {saving ? <><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Saving…</> : initial.id ? 'Update Post' : 'Publish Post'}
          </button>
        </div>
      </div>

      {/* ── Content tab ── */}
      {activeTab === 'content' && (
        <div className="space-y-5">
          {/* Title */}
          <div>
            <label className={labelCls}>Title <span className="text-rose-400">*</span></label>
            <input type="text" value={form.title ?? ''} onChange={e => set('title')(e.target.value)}
              placeholder="How I Ranked 47 Blog Posts in 30 Days"
              className={inputCls + ' text-lg font-bold'} />
          </div>

          {/* Slug */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Slug (URL)</label>
              <input type="text" value={form.slug ?? ''} onChange={e => set('slug')(e.target.value)}
                placeholder="how-i-ranked-47-posts" className={inputCls + ' font-mono text-xs'} />
              <p className="text-[#94A3B8] text-[10px] mt-1">/blog/{form.slug || 'your-slug'}</p>
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select value={form.category ?? 'SEO'} onChange={e => set('category')(e.target.value)} className={inputCls}>
                {['SEO', 'Content Writing', 'Link Building', 'Technical SEO', 'Case Study', 'Tools', 'Strategy'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Excerpt */}
          <div>
            <label className={labelCls}>Excerpt / Description</label>
            <textarea value={form.excerpt ?? ''} onChange={e => set('excerpt')(e.target.value)}
              rows={2} placeholder="A short 1-2 sentence summary shown on the blog list…"
              className={inputCls + ' resize-none'} />
          </div>

          {/* Tags */}
          <div>
            <label className={labelCls}>Tags</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {(form.tags ?? []).map((tag, i) => (
                <span key={i} className="inline-flex items-center gap-1 bg-[#6366F1]/10 text-[#6366F1] text-xs font-bold px-2.5 py-1 rounded-full">
                  {tag}
                  <button onClick={() => removeTag(i)} className="text-[#6366F1]/60 hover:text-[#6366F1] ml-0.5 leading-none">×</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input type="text" value={tagInput} onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                placeholder="Add tag, press Enter…" className={inputCls + ' flex-1'} />
              <button onClick={addTag} className="px-3 py-2 bg-[#6366F1]/10 text-[#6366F1] rounded-xl text-sm font-bold hover:bg-[#6366F1]/20 transition">Add</button>
            </div>
          </div>

          {/* Key Takeaways */}
          <div>
            <label className={labelCls}>Key Takeaways</label>
            <div className="space-y-2 mb-2">
              {(form.keyTakeaways ?? []).map((kt, i) => (
                <div key={i} className="flex items-start gap-2 bg-[#F8FAFC] dark:bg-[#0F172A]/60 rounded-xl p-3 border border-[#E2E8F0] dark:border-[#334155]">
                  <span className="w-4 h-4 rounded-full bg-[#6366F1]/15 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1]" />
                  </span>
                  <input type="text" value={kt}
                    onChange={e => set('keyTakeaways')((form.keyTakeaways ?? []).map((k, idx) => idx === i ? e.target.value : k))}
                    className={inputCls + ' flex-1 py-1'} />
                  <button onClick={() => removeKt(i)} className="text-[#94A3B8] hover:text-red-500 text-lg leading-none shrink-0">×</button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input type="text" value={ktInput} onChange={e => setKtInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addKt(); } }}
                placeholder="Add a key takeaway, press Enter…" className={inputCls + ' flex-1'} />
              <button onClick={addKt} className="px-3 py-2 bg-[#6366F1]/10 text-[#6366F1] rounded-xl text-sm font-bold hover:bg-[#6366F1]/20 transition">Add</button>
            </div>
          </div>

          {/* Body editor */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelCls + ' mb-0'}>Article Body (Markdown)</label>
              <div className="flex items-center gap-2">
                <span className="text-[#94A3B8] text-[10px]">{wordCount} words · ~{Math.max(1, Math.ceil(wordCount/200))} min read</span>
                <button onClick={() => setPreview(p => !p)}
                  className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition ${preview ? 'bg-[#6366F1] text-white border-[#6366F1]' : 'border-[#E2E8F0] dark:border-[#334155] text-[#94A3B8] hover:text-[#6366F1]'}`}>
                  {preview ? <FaCode size={10} /> : <FaEye size={10} />}
                  {preview ? 'Edit' : 'Preview'}
                </button>
              </div>
            </div>

            {!preview ? (
              <div className="border border-[#E2E8F0] dark:border-[#334155] rounded-xl overflow-hidden">
                <div className="bg-[#F8FAFC] dark:bg-[#0F172A]/60 border-b border-[#E2E8F0] dark:border-[#334155] px-3 py-2">
                  <MdToolbar textareaRef={textareaRef} value={form.body ?? ''} onChange={v => set('body')(v)} />
                </div>
                <textarea
                  ref={textareaRef}
                  value={form.body ?? ''}
                  onChange={e => set('body')(e.target.value)}
                  placeholder={`Write your article in Markdown…\n\n## Introduction\n\nYour article intro goes here.\n\n## Key Point One\n\nExpand on each point in detail.\n\n> **Pro tip:** Use blockquotes for important insights.\n\n- Bullet 1\n- Bullet 2`}
                  rows={24}
                  className="w-full bg-white dark:bg-[#0F172A] px-4 py-3 text-sm text-[#334155] dark:text-white font-mono leading-relaxed focus:outline-none resize-y"
                />
              </div>
            ) : (
              <div className="border border-[#E2E8F0] dark:border-[#334155] rounded-xl overflow-hidden">
                <div className="bg-[#F8FAFC] dark:bg-[#0F172A]/60 border-b border-[#E2E8F0] dark:border-[#334155] px-4 py-2 flex items-center gap-2">
                  <FaEye className="text-[#6366F1]" size={12} />
                  <span className="text-xs font-bold text-[#94A3B8] uppercase tracking-widest">Markdown Preview</span>
                </div>
                <div className="prose prose-sm dark:prose-invert max-w-none px-6 py-5 bg-white dark:bg-[#0F172A] min-h-[400px]
                  prose-headings:font-bold prose-headings:text-[#0F172A] dark:prose-headings:text-white
                  prose-h2:text-xl prose-h3:text-lg prose-h2:border-l-4 prose-h2:border-[#6366F1] prose-h2:pl-3
                  prose-a:text-[#6366F1] prose-strong:text-[#0F172A] dark:prose-strong:text-white
                  prose-blockquote:border-l-[#6366F1] prose-blockquote:text-[#334155] dark:prose-blockquote:text-[#94A3B8]
                  prose-code:text-[#6366F1] prose-code:bg-[#6366F1]/10 prose-code:px-1 prose-code:rounded
                  prose-li:text-[#334155] dark:prose-li:text-[#94A3B8]">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {form.body || '*Start writing to see a preview…*'}
                  </ReactMarkdown>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Cover & Style tab ── */}
      {activeTab === 'cover' && (
        <div className="space-y-6">
          <CoverImageField value={form.coverUrl ?? ''} onChange={set('coverUrl')} />
          <div>
            <label className={labelCls}>Gradient Color (shown as card background)</label>
            <div className="grid grid-cols-4 gap-3">
              {GRADIENTS.map(g => (
                <button key={g} onClick={() => set('gradient')(g)}
                  className={`h-16 rounded-xl bg-gradient-to-br ${g} transition-all ${form.gradient === g ? 'ring-4 ring-[#6366F1] ring-offset-2 scale-105' : 'opacity-70 hover:opacity-100 hover:scale-105'}`} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── SEO tab ── */}
      {activeTab === 'seo' && (
        <div className="space-y-5">
          <div className="bg-[#F8FAFC] dark:bg-[#0F172A]/60 rounded-xl p-4 border border-[#E2E8F0] dark:border-[#334155] mb-4">
            <p className="text-xs font-bold text-[#334155] dark:text-white mb-1">Search Preview</p>
            <div className="mt-2">
              <p className="text-[#1a0dab] dark:text-[#8ab4f8] text-base font-medium leading-tight mb-0.5">
                {form.seoTitle || form.title || 'Your post title'}
              </p>
              <p className="text-[#006621] dark:text-[#34a853] text-xs">aliraza.com/blog/{form.slug || 'your-slug'}</p>
              <p className="text-[#545454] dark:text-[#94A3B8] text-sm mt-0.5 line-clamp-2">
                {form.seoDescription || form.excerpt || 'Your meta description appears here — aim for 155–160 characters.'}
              </p>
            </div>
          </div>
          <div>
            <label className={labelCls}>SEO Title <span className="text-[#94A3B8] font-normal normal-case tracking-normal">(leave blank to use post title)</span></label>
            <input type="text" value={form.seoTitle ?? ''} onChange={e => set('seoTitle')(e.target.value)}
              placeholder={form.title || 'SEO optimised title…'} className={inputCls} />
            <p className="text-[#94A3B8] text-xs mt-1">{(form.seoTitle ?? '').length}/60 · recommended ≤60 chars</p>
          </div>
          <div>
            <label className={labelCls}>Meta Description <span className="text-[#94A3B8] font-normal normal-case tracking-normal">(leave blank to use excerpt)</span></label>
            <textarea value={form.seoDescription ?? ''} onChange={e => set('seoDescription')(e.target.value)}
              rows={3} placeholder={form.excerpt || 'Meta description for search engines…'}
              className={inputCls + ' resize-none'} />
            <p className="text-[#94A3B8] text-xs mt-1">{(form.seoDescription ?? '').length}/160 · recommended ≤160 chars</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Post List ──────────────────────────────────────────────── */
function PostList({ posts, onEdit, onDelete, onNew }: {
  posts: BlogPost[];
  onEdit: (p: BlogPost) => void;
  onDelete: (id: number) => void;
  onNew: () => void;
}) {
  const [deleting, setDeleting] = useState<number | null>(null);
  const [confirm,  setConfirm]  = useState<number | null>(null);

  const doDelete = async (id: number) => {
    setDeleting(id);
    await fetch(`/api/admin/blog/${id}`, { method: 'DELETE', credentials: 'include' });
    onDelete(id);
    setDeleting(null); setConfirm(null);
  };

  const published = posts.filter(p => p.status === 'published');
  const drafts    = posts.filter(p => p.status === 'draft');

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Posts', value: posts.length, color: 'text-[#6366F1]' },
          { label: 'Published',   value: published.length, color: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Drafts',      value: drafts.length, color: 'text-amber-600 dark:text-amber-400' },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-4 text-center">
            <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
            <p className="text-[#94A3B8] text-xs uppercase tracking-widest font-bold mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* New post button */}
      <button onClick={onNew}
        className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-[#6366F1]/30 hover:border-[#6366F1] text-[#6366F1] hover:bg-[#6366F1]/5 rounded-2xl py-4 font-bold text-sm transition-all duration-200">
        <FaPlus size={12} /> Write New Post
      </button>

      {/* Post rows */}
      {posts.length === 0 ? (
        <div className="text-center py-16 text-[#94A3B8]">
          <p className="text-5xl mb-4">📝</p>
          <p className="text-lg font-bold text-[#334155] dark:text-white mb-2">No posts yet</p>
          <p className="text-sm">Click "Write New Post" to publish your first article.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map(post => (
            <div key={post.id}
              className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-4 flex items-center gap-4 hover:border-[#6366F1]/30 transition-colors">
              {/* Gradient swatch / cover */}
              <div className={`w-16 h-14 rounded-xl bg-gradient-to-br ${post.gradient} shrink-0 overflow-hidden`}>
                {post.coverUrl && <img src={post.coverUrl} alt="" className="w-full h-full object-cover" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${post.status === 'published' ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400' : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400'}`}>
                    {post.status}
                  </span>
                  <span className="text-[10px] text-[#6366F1] font-semibold bg-[#6366F1]/10 px-2 py-0.5 rounded-full">{post.category}</span>
                </div>
                <p className="font-bold text-[#0F172A] dark:text-white text-sm leading-snug truncate">{post.title}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-[#94A3B8] text-xs flex items-center gap-1">
                    <FaClock size={9} />
                    {post.publishedAt
                      ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                      : `Updated ${new Date(post.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                  </span>
                  <span className="text-[#94A3B8] text-xs">/blog/{post.slug}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {post.status === 'published' && (
                  <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer"
                    className="w-8 h-8 rounded-lg bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#94A3B8] hover:text-[#6366F1] hover:border-[#6366F1] transition">
                    <FaEye size={12} />
                  </a>
                )}
                <button onClick={() => onEdit(post)}
                  className="w-8 h-8 rounded-lg bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#94A3B8] hover:text-[#6366F1] hover:border-[#6366F1] transition">
                  <FaEdit size={12} />
                </button>
                {confirm === post.id ? (
                  <div className="flex items-center gap-1">
                    <button onClick={() => doDelete(post.id)} disabled={deleting === post.id}
                      className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-lg hover:bg-red-600 disabled:opacity-60 transition">
                      {deleting === post.id ? '…' : 'Delete'}
                    </button>
                    <button onClick={() => setConfirm(null)} className="px-2 py-1 text-[#94A3B8] text-xs font-bold">Cancel</button>
                  </div>
                ) : (
                  <button onClick={() => setConfirm(post.id)}
                    className="w-8 h-8 rounded-lg bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#94A3B8] hover:text-red-500 hover:border-red-300 transition">
                    <FaTrash size={11} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Main tab ───────────────────────────────────────────────── */
export default function AdminBlogTab() {
  const [posts,  setPosts]  = useState<BlogPost[]>([]);
  const [mode,   setMode]   = useState<EditorMode>('list');
  const [editing, setEditing] = useState<Partial<BlogPost> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved,   setSaved]   = useState(false);

  useEffect(() => {
    fetch('/api/admin/blog', { credentials: 'include' })
      .then(r => r.json())
      .then((data: BlogPost[]) => { setPosts(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const openNew  = () => { setEditing(blank()); setMode('edit'); setSaved(false); };
  const openEdit = (p: BlogPost) => { setEditing(p); setMode('edit'); setSaved(false); };

  const handleSave = (saved: BlogPost) => {
    setPosts(prev => {
      const idx = prev.findIndex(p => p.id === saved.id);
      return idx >= 0 ? prev.map(p => p.id === saved.id ? saved : p) : [saved, ...prev];
    });
    setSaved(true);
    setMode('list');
  };

  const handleDelete = (id: number) => setPosts(prev => prev.filter(p => p.id !== id));

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <svg className="animate-spin h-8 w-8 text-[#6366F1]" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
      </svg>
    </div>
  );

  return (
    <div>
      {saved && mode === 'list' && (
        <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 rounded-xl px-4 py-3 text-sm font-bold mb-5 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          Post saved successfully!
        </div>
      )}
      {mode === 'list' ? (
        <PostList posts={posts} onEdit={openEdit} onDelete={handleDelete} onNew={openNew} />
      ) : (
        <PostEditor
          initial={editing ?? blank()}
          onSave={handleSave}
          onCancel={() => setMode('list')}
        />
      )}
    </div>
  );
}
