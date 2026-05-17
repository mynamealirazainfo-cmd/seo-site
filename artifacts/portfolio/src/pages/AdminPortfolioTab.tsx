import { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaStar, FaEye, FaEyeSlash, FaArrowUp, FaArrowDown, FaTimes, FaCheck } from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';

interface Metric { label: string; before: number; after: number; suffix: string; prefix?: string; }

interface Project {
  id: number; title: string; slug: string; client: string; clientType?: string;
  industry?: string; category: string; tag?: string; timeline?: string; gradient: string;
  challenge?: string; strategies: string[]; metrics: Metric[]; chartData: number[];
  chartLabel?: string; result?: string; testimonialQuote?: string; testimonialAuthor?: string;
  testimonialRole?: string; coverImage?: string; isFeatured: boolean; isPublished: boolean;
  sortOrder: number; createdAt: string; updatedAt: string;
}

const GRADIENTS = [
  { label: 'Violet → Indigo',   value: 'from-violet-500 to-indigo-600'  },
  { label: 'Indigo → Blue',     value: 'from-indigo-500 to-blue-600'    },
  { label: 'Emerald → Teal',    value: 'from-emerald-500 to-teal-600'   },
  { label: 'Orange → Rose',     value: 'from-orange-500 to-rose-600'    },
  { label: 'Sky → Indigo',      value: 'from-sky-500 to-indigo-600'     },
  { label: 'Pink → Purple',     value: 'from-pink-500 to-purple-600'    },
  { label: 'Amber → Orange',    value: 'from-amber-500 to-orange-600'   },
  { label: 'Teal → Cyan',       value: 'from-teal-500 to-cyan-600'      },
];

const CATEGORIES = ['SEO', 'Content Writing', 'Link Building', 'Technical SEO', 'Local SEO'];

function slugify(t: string) {
  return t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const EMPTY: Omit<Project, 'id' | 'createdAt' | 'updatedAt'> = {
  title: '', slug: '', client: '', clientType: '', industry: '', category: 'SEO',
  tag: '', timeline: '', gradient: 'from-violet-500 to-indigo-600', challenge: '',
  strategies: [''], metrics: [{ label: '', before: 0, after: 0, suffix: '' }],
  chartData: [], chartLabel: '', result: '', testimonialQuote: '',
  testimonialAuthor: '', testimonialRole: '', coverImage: '',
  isFeatured: false, isPublished: true, sortOrder: 0,
};

const inputCls = 'w-full bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] rounded-xl px-4 py-2.5 text-sm text-[#334155] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 transition-all';
const labelCls = 'block text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-1.5';

export default function AdminPortfolioTab() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [view,     setView]     = useState<'list' | 'form'>('list');
  const [editing,  setEditing]  = useState<Project | null>(null);
  const [form,     setForm]     = useState({ ...EMPTY });
  const [saving,   setSaving]   = useState(false);
  const [err,      setErr]      = useState('');
  const [deleting, setDeleting] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    fetch('/api/admin/portfolio', { credentials: 'include' })
      .then(r => r.json())
      .then(d => setProjects(d.projects ?? []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY });
    setErr('');
    setView('form');
  };

  const openEdit = (p: Project) => {
    setEditing(p);
    setForm({
      title: p.title, slug: p.slug, client: p.client, clientType: p.clientType ?? '',
      industry: p.industry ?? '', category: p.category, tag: p.tag ?? '',
      timeline: p.timeline ?? '', gradient: p.gradient, challenge: p.challenge ?? '',
      strategies: p.strategies.length ? p.strategies : [''],
      metrics: p.metrics.length ? p.metrics : [{ label: '', before: 0, after: 0, suffix: '' }],
      chartData: p.chartData, chartLabel: p.chartLabel ?? '', result: p.result ?? '',
      testimonialQuote: p.testimonialQuote ?? '', testimonialAuthor: p.testimonialAuthor ?? '',
      testimonialRole: p.testimonialRole ?? '', coverImage: p.coverImage ?? '',
      isFeatured: p.isFeatured, isPublished: p.isPublished, sortOrder: p.sortOrder,
    });
    setErr('');
    setView('form');
  };

  const handleTitleChange = (t: string) => {
    setForm(f => ({ ...f, title: t, slug: editing ? f.slug : slugify(t) }));
  };

  const save = async () => {
    if (!form.title.trim() || !form.client.trim()) { setErr('Title and client are required.'); return; }
    setSaving(true); setErr('');
    const payload = {
      ...form,
      strategies: form.strategies.filter(s => s.trim()),
      metrics:    form.metrics.filter(m => m.label.trim()),
      chartData:  form.chartData,
    };
    try {
      const url    = editing ? `/api/admin/portfolio/${editing.id}` : '/api/admin/portfolio';
      const method = editing ? 'PUT' : 'POST';
      const res    = await fetch(url, {
        method, credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error ?? 'Save failed'); }
      load();
      setView('list');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const deleteProject = async (id: number) => {
    if (!confirm('Delete this case study? This cannot be undone.')) return;
    setDeleting(id);
    await fetch(`/api/admin/portfolio/${id}`, { method: 'DELETE', credentials: 'include' });
    setDeleting(null);
    load();
  };

  const togglePublish = async (p: Project) => {
    await fetch(`/api/admin/portfolio/${p.id}`, {
      method: 'PUT', credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    load();
  };

  const toggleFeatured = async (p: Project) => {
    await fetch(`/api/admin/portfolio/${p.id}`, {
      method: 'PUT', credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isFeatured: !p.isFeatured }),
    });
    load();
  };

  /* ── Strategy helpers ── */
  const addStrategy   = () => setForm(f => ({ ...f, strategies: [...f.strategies, ''] }));
  const removeStrategy = (i: number) => setForm(f => ({ ...f, strategies: f.strategies.filter((_, j) => j !== i) }));
  const setStrategy   = (i: number, v: string) => setForm(f => {
    const s = [...f.strategies]; s[i] = v; return { ...f, strategies: s };
  });

  /* ── Metric helpers ── */
  const addMetric    = () => setForm(f => ({ ...f, metrics: [...f.metrics, { label: '', before: 0, after: 0, suffix: '' }] }));
  const removeMetric = (i: number) => setForm(f => ({ ...f, metrics: f.metrics.filter((_, j) => j !== i) }));
  const setMetric    = (i: number, key: keyof Metric, v: string | number) => setForm(f => {
    const m = [...f.metrics]; m[i] = { ...m[i]!, [key]: v }; return { ...f, metrics: m };
  });

  /* ── List ── */
  if (view === 'list') {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-[#0F172A] dark:text-white font-extrabold text-xl flex items-center gap-2">
              <HiSparkles className="text-[#6366F1]" size={18} /> Case Studies
            </h2>
            <p className="text-[#94A3B8] text-xs mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''} · shown on /portfolio page</p>
          </div>
          <button onClick={openCreate}
            className="flex items-center gap-2 bg-[#6366F1] text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition">
            <FaPlus size={11} /> New Case Study
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-40 text-[#94A3B8] text-sm">Loading…</div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 text-center">
            <div className="w-16 h-16 bg-[#6366F1]/10 rounded-2xl flex items-center justify-center mb-4">
              <HiSparkles className="text-[#6366F1]" size={28} />
            </div>
            <p className="font-bold text-[#0F172A] dark:text-white mb-1">No case studies yet</p>
            <p className="text-[#94A3B8] text-sm mb-4">Add your first client project to showcase results.</p>
            <button onClick={openCreate}
              className="bg-[#6366F1] text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition">
              <FaPlus className="inline mr-1.5" size={10} /> Add Case Study
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map(p => (
              <div key={p.id}
                className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 flex items-center gap-4 hover:border-[#6366F1]/30 transition">
                {/* Gradient swatch */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${p.gradient} shrink-0`} />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[#0F172A] dark:text-white text-sm truncate">{p.title}</span>
                    {p.isFeatured && (
                      <span className="bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 text-[10px] font-bold rounded-full px-2 py-0.5">Featured</span>
                    )}
                    <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${
                      p.isPublished
                        ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                        : 'bg-[#F1F5F9] dark:bg-[#334155] text-[#94A3B8]'
                    }`}>
                      {p.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="text-[#94A3B8] text-xs mt-0.5 truncate">{p.client} · {p.category} {p.timeline ? `· ${p.timeline}` : ''}</p>
                  <p className="text-[#6366F1]/70 text-[10px] mt-0.5 font-mono">/portfolio/{p.slug}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => toggleFeatured(p)} title={p.isFeatured ? 'Unfeature' : 'Feature'}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${p.isFeatured ? 'text-amber-500 bg-amber-50 dark:bg-amber-500/10' : 'text-[#94A3B8] hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10'}`}>
                    <FaStar size={11} />
                  </button>
                  <button onClick={() => togglePublish(p)} title={p.isPublished ? 'Unpublish' : 'Publish'}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/10 transition">
                    {p.isPublished ? <FaEye size={11} /> : <FaEyeSlash size={11} />}
                  </button>
                  <button onClick={() => openEdit(p)} title="Edit"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/10 transition">
                    <FaEdit size={11} />
                  </button>
                  <button onClick={() => deleteProject(p.id)} title="Delete" disabled={deleting === p.id}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition disabled:opacity-40">
                    <FaTrash size={11} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ── Form ── */
  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setView('list')}
          className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#94A3B8] hover:text-[#6366F1] hover:border-[#6366F1] transition">
          <FaTimes size={12} />
        </button>
        <div>
          <h2 className="text-[#0F172A] dark:text-white font-extrabold text-xl">
            {editing ? 'Edit Case Study' : 'New Case Study'}
          </h2>
          <p className="text-[#94A3B8] text-xs">Fill in the details below. Only published projects appear on the site.</p>
        </div>
      </div>

      {err && (
        <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-sm rounded-xl px-4 py-3 mb-6">
          {err}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">

        {/* ── LEFT COLUMN ── */}
        <div className="space-y-5">

          {/* Basic info */}
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#94A3B8]">Basic Info</h3>

            <div><label className={labelCls}>Project Title <span className="text-rose-400">*</span></label>
              <input value={form.title} onChange={e => handleTitleChange(e.target.value)}
                placeholder="E-Commerce SEO Overhaul" className={inputCls} />
            </div>

            <div><label className={labelCls}>Slug (URL)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] text-xs">/portfolio/</span>
                <input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: slugify(e.target.value) }))}
                  placeholder="ecommerce-seo-overhaul" className={`${inputCls} pl-[5.5rem]`} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Client / Company <span className="text-rose-400">*</span></label>
                <input value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))}
                  placeholder="TechFlow Inc." className={inputCls} />
              </div>
              <div><label className={labelCls}>Client Type</label>
                <input value={form.clientType} onChange={e => setForm(f => ({ ...f, clientType: e.target.value }))}
                  placeholder="B2B SaaS Platform" className={inputCls} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  className={inputCls}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div><label className={labelCls}>Industry</label>
                <input value={form.industry} onChange={e => setForm(f => ({ ...f, industry: e.target.value }))}
                  placeholder="Project Management Software" className={inputCls} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Tag</label>
                <input value={form.tag} onChange={e => setForm(f => ({ ...f, tag: e.target.value }))}
                  placeholder="SaaS / B2B" className={inputCls} />
              </div>
              <div><label className={labelCls}>Timeline</label>
                <input value={form.timeline} onChange={e => setForm(f => ({ ...f, timeline: e.target.value }))}
                  placeholder="6-Month Engagement" className={inputCls} />
              </div>
            </div>

            <div><label className={labelCls}>Gradient Theme</label>
              <select value={form.gradient} onChange={e => setForm(f => ({ ...f, gradient: e.target.value }))}
                className={inputCls}>
                {GRADIENTS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
              </select>
              <div className={`mt-2 h-8 rounded-xl bg-gradient-to-br ${form.gradient}`} />
            </div>
          </div>

          {/* Challenge */}
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-4">The Challenge</h3>
            <textarea value={form.challenge} onChange={e => setForm(f => ({ ...f, challenge: e.target.value }))}
              rows={4} placeholder="Describe the client's problem before you started…"
              className={`${inputCls} resize-y`} />
          </div>

          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-4">Before / After Story</h3>
            <p className="text-[#64748B] dark:text-[#94A3B8] text-sm leading-relaxed mb-3">
              Use the challenge to show the before state, strategies to show the work, and metrics to show the after state.
            </p>
            <p className="text-[#64748B] dark:text-[#94A3B8] text-sm leading-relaxed">
              Add one clear result summary so visitors can understand the outcome in a single sentence.
            </p>
          </div>

          {/* Strategies */}
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#94A3B8]">Strategies Used</h3>
              <button onClick={addStrategy} className="text-[#6366F1] text-xs font-bold hover:underline flex items-center gap-1">
                <FaPlus size={9} /> Add
              </button>
            </div>
            <div className="space-y-2">
              {form.strategies.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input value={s} onChange={e => setStrategy(i, e.target.value)}
                    placeholder={`Strategy ${i + 1}`} className={`${inputCls} flex-1`} />
                  {form.strategies.length > 1 && (
                    <button onClick={() => removeStrategy(i)}
                      className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#94A3B8] hover:text-rose-500 hover:border-rose-300 transition shrink-0">
                      <FaTimes size={10} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Result summary */}
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-4">Key Result Summary</h3>
            <input value={form.result} onChange={e => setForm(f => ({ ...f, result: e.target.value }))}
              placeholder="Grew organic traffic 1,608% in 6 months." className={inputCls} />
          </div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="space-y-5">

          {/* Metrics */}
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#94A3B8]">Before / After Metrics</h3>
              <button onClick={addMetric} className="text-[#6366F1] text-xs font-bold hover:underline flex items-center gap-1">
                <FaPlus size={9} /> Add
              </button>
            </div>
            <div className="space-y-4">
              {form.metrics.map((m, i) => (
                <div key={i} className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-xl p-4 relative">
                  {form.metrics.length > 1 && (
                    <button onClick={() => removeMetric(i)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-rose-500 transition">
                      <FaTimes size={9} />
                    </button>
                  )}
                  <input value={m.label} onChange={e => setMetric(i, 'label', e.target.value)}
                    placeholder="Metric label (e.g. Monthly Organic Visitors)"
                    className={`${inputCls} mb-2`} />
                  <div className="grid grid-cols-4 gap-2">
                    <div><label className="text-[10px] text-[#94A3B8] font-bold uppercase">Prefix</label>
                      <input value={m.prefix ?? ''} onChange={e => setMetric(i, 'prefix', e.target.value)}
                        placeholder="$" className={inputCls} />
                    </div>
                    <div><label className="text-[10px] text-[#94A3B8] font-bold uppercase">Before</label>
                      <input type="number" value={m.before} onChange={e => setMetric(i, 'before', Number(e.target.value))}
                        className={inputCls} />
                    </div>
                    <div><label className="text-[10px] text-[#94A3B8] font-bold uppercase">After</label>
                      <input type="number" value={m.after} onChange={e => setMetric(i, 'after', Number(e.target.value))}
                        className={inputCls} />
                    </div>
                    <div><label className="text-[10px] text-[#94A3B8] font-bold uppercase">Suffix</label>
                      <input value={m.suffix} onChange={e => setMetric(i, 'suffix', e.target.value)}
                        placeholder="/mo" className={inputCls} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-4">Growth Chart</h3>
            <div><label className={labelCls}>Data Points (comma-separated)</label>
              <input
                value={form.chartData.join(', ')}
                onChange={e => {
                  const vals = e.target.value.split(',').map(v => Number(v.trim())).filter(n => !isNaN(n));
                  setForm(f => ({ ...f, chartData: vals }));
                }}
                placeholder="2400, 5800, 11200, 19600, 30400, 41000"
                className={inputCls}
              />
            </div>
            <div className="mt-3"><label className={labelCls}>Chart Label</label>
              <input value={form.chartLabel} onChange={e => setForm(f => ({ ...f, chartLabel: e.target.value }))}
                placeholder="Organic visitors over 6 months" className={inputCls} />
            </div>
          </div>

          {/* Testimonial */}
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-4">Client Testimonial</h3>
            <div className="space-y-3">
              <textarea value={form.testimonialQuote} onChange={e => setForm(f => ({ ...f, testimonialQuote: e.target.value }))}
                rows={3} placeholder="What did the client say?" className={`${inputCls} resize-y`} />
              <div className="grid grid-cols-2 gap-3">
                <input value={form.testimonialAuthor} onChange={e => setForm(f => ({ ...f, testimonialAuthor: e.target.value }))}
                  placeholder="James Whitfield" className={inputCls} />
                <input value={form.testimonialRole} onChange={e => setForm(f => ({ ...f, testimonialRole: e.target.value }))}
                  placeholder="Head of Growth, TechFlow" className={inputCls} />
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-4">Settings</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <div onClick={() => setForm(f => ({ ...f, isPublished: !f.isPublished }))}
                  className={`w-10 h-5 rounded-full transition-colors ${form.isPublished ? 'bg-[#6366F1]' : 'bg-[#E2E8F0] dark:bg-[#334155]'} relative`}>
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${form.isPublished ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </div>
                <span className="text-sm text-[#334155] dark:text-white font-medium">Published (visible on site)</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <div onClick={() => setForm(f => ({ ...f, isFeatured: !f.isFeatured }))}
                  className={`w-10 h-5 rounded-full transition-colors ${form.isFeatured ? 'bg-amber-500' : 'bg-[#E2E8F0] dark:bg-[#334155]'} relative`}>
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${form.isFeatured ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </div>
                <span className="text-sm text-[#334155] dark:text-white font-medium">Featured (shown on homepage)</span>
              </label>
              <div>
                <label className={labelCls}>Sort Order</label>
                <input type="number" value={form.sortOrder}
                  onChange={e => setForm(f => ({ ...f, sortOrder: Number(e.target.value) }))}
                  className={inputCls} />
                <p className="text-[#94A3B8] text-xs mt-1">Lower numbers appear first.</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={() => setView('list')}
              className="flex-1 border border-[#E2E8F0] dark:border-[#334155] text-[#334155] dark:text-white rounded-xl py-3 font-bold text-sm hover:bg-[#F8FAFC] dark:hover:bg-[#334155]/30 transition">
              Cancel
            </button>
            <button onClick={save} disabled={saving}
              className="flex-1 bg-[#6366F1] text-white rounded-xl py-3 font-bold text-sm hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2">
              {saving ? (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
              ) : <FaCheck size={12} />}
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Case Study'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
