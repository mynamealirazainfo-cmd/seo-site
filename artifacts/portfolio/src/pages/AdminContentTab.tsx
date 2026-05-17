import { useState, useEffect, useCallback, useRef } from 'react';
import { defaultContent, type ContentMap } from '../context/defaultContent';

/* ─── Shared styles ───────────────────────────────────────────── */
const inputCls    = 'w-full bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] rounded-xl px-4 py-2.5 text-sm text-[#334155] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 transition-all';
const textareaCls = inputCls + ' resize-y leading-relaxed';
const labelCls    = 'block text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-1.5';

/* ─── Plain text / url field ──────────────────────────────────── */
function Field({ label, value, onChange, multiline = false, placeholder = '', type = 'text' }: {
  label: string; value: string; onChange: (v: string) => void;
  multiline?: boolean; placeholder?: string; type?: string;
}) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {multiline ? (
        <textarea value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder} rows={3} className={textareaCls} />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder} className={inputCls} />
      )}
    </div>
  );
}

/* ─── Number field ────────────────────────────────────────────── */
function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <input type="number" value={value} onChange={e => onChange(Number(e.target.value))} className={inputCls} />
    </div>
  );
}

/* ─── Image field with drag-and-drop upload ───────────────────── */
function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [dragging,    setDragging]    = useState(false);
  const [uploading,   setUploading]   = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [progress,    setProgress]    = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const doUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) { setUploadError('Please upload an image file (JPG, PNG, WebP, GIF).'); return; }
    if (file.size > 5 * 1024 * 1024)    { setUploadError('File must be under 5 MB.'); return; }

    setUploading(true); setUploadError(''); setProgress(0);

    const formData = new FormData();
    formData.append('image', file);

    try {
      // Fake progress tick while uploading
      const ticker = setInterval(() => setProgress(p => Math.min(p + 15, 85)), 120);

      const res  = await fetch('/api/admin/upload', {
        method: 'POST', credentials: 'include', body: formData,
      });
      clearInterval(ticker);
      setProgress(100);

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Upload failed');
      onChange(data.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 600);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) doUpload(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) doUpload(file);
    e.target.value = '';
  };

  return (
    <div>
      <label className={labelCls}>{label}</label>

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200 overflow-hidden ${
          dragging
            ? 'border-[#6366F1] bg-[#6366F1]/10 scale-[1.01]'
            : 'border-[#E2E8F0] dark:border-[#334155] hover:border-[#6366F1]/60 hover:bg-[#6366F1]/5'
        } ${uploading ? 'pointer-events-none' : ''}`}
      >
        {/* Progress bar */}
        {uploading && (
          <div className="absolute top-0 left-0 h-1 bg-[#6366F1] transition-all duration-150 rounded-full"
            style={{ width: `${progress}%` }} />
        )}

        {value ? (
          /* Preview when image is set */
          <div className="flex items-center gap-4 p-4">
            <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-[#E2E8F0] dark:border-[#334155]">
              <img src={value} alt="" className="w-full h-full object-cover"
                onError={e => { (e.target as HTMLImageElement).style.opacity = '0.3'; }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#0F172A] dark:text-white mb-1">
                {uploading ? 'Uploading new image…' : 'Image set'}
              </p>
              <p className="text-xs text-[#94A3B8] truncate mb-2">{value}</p>
              <div className="flex gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-xs text-[#6366F1] font-bold">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Click or drag to replace
                </span>
                <button
                  type="button"
                  onClick={e => { e.stopPropagation(); onChange(''); }}
                  className="text-xs text-red-400 hover:text-red-600 font-bold transition"
                >
                  Remove image
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
            {uploading ? (
              <>
                <svg className="animate-spin w-8 h-8 text-[#6366F1] mb-3" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                <p className="text-sm font-semibold text-[#334155] dark:text-white">Uploading…</p>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-2xl bg-[#6366F1]/10 flex items-center justify-center mb-3">
                  <svg className="w-6 h-6 text-[#6366F1]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-[#334155] dark:text-white mb-1">
                  {dragging ? 'Drop to upload!' : 'Drag & drop your photo here'}
                </p>
                <p className="text-xs text-[#94A3B8] mb-3">or click to browse files</p>
                <p className="text-[10px] text-[#CBD5E1] dark:text-[#475569]">JPG, PNG, WebP, GIF · max 5 MB</p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Error */}
      {uploadError && (
        <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
          <span>⚠️</span>{uploadError}
        </p>
      )}

      {/* URL fallback input */}
      <div className="mt-2">
        <p className="text-[10px] text-[#94A3B8] mb-1">Or paste an image URL directly:</p>
        <input
          type="url"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="https://example.com/photo.jpg"
          className={inputCls + ' text-xs'}
          onClick={e => e.stopPropagation()}
        />
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
    </div>
  );
}

/* ─── Section editors ──────────────────────────────────────────── */

function GlobalEditor({ data, onChange }: { data: ContentMap['global']; onChange: (d: ContentMap['global']) => void }) {
  const set = (k: keyof typeof data) => (v: string) => onChange({ ...data, [k]: v });
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-5">
        <Field label="Your Name"                  value={data.name}         onChange={set('name')}         placeholder="Ali Raza" />
        <Field label="Email"                       value={data.email}        onChange={set('email')}        placeholder="ali@example.com" />
        <Field label="Phone / WhatsApp Display"    value={data.whatsapp}     onChange={set('whatsapp')}     placeholder="+1 (555) 000-0000" />
        <Field label="Location"                    value={data.location}     onChange={set('location')}     placeholder="Available Worldwide" />
        <Field label="Response Time"               value={data.responseTime} onChange={set('responseTime')} placeholder="Within 24 hours" />
        <Field label="CV / Resume URL"             value={data.cvUrl}        onChange={set('cvUrl')}        placeholder="https://..." />
        <Field label="Calendly / Booking URL"      value={data.calendlyUrl}  onChange={set('calendlyUrl')}  placeholder="https://calendly.com/..." />
        <Field label="Copyright Text"              value={data.copyright}    onChange={set('copyright')}    placeholder="© 2025 Ali Raza..." />
      </div>
      <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#334155]">
        <p className={labelCls + ' mb-3'}>Social Links</p>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="LinkedIn URL" value={data.linkedin} onChange={set('linkedin')} placeholder="https://linkedin.com/in/..." />
          <Field label="Twitter / X URL" value={data.twitter} onChange={set('twitter')} placeholder="https://twitter.com/..." />
          <Field label="GitHub URL"   value={data.github}   onChange={set('github')}   placeholder="https://github.com/..." />
        </div>
      </div>
    </div>
  );
}

function HeroEditor({ data, onChange }: { data: ContentMap['hero']; onChange: (d: ContentMap['hero']) => void }) {
  const set = (k: keyof typeof data) => (v: string | number) => onChange({ ...data, [k]: v });
  return (
    <div className="space-y-5">
      <div className="bg-[#F8FAFC] dark:bg-[#0F172A]/60 rounded-xl p-4 space-y-4 border border-[#E2E8F0] dark:border-[#334155]">
        <p className={labelCls}>Headline (3 parts)</p>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Part 1"             value={data.headlinePart1}     onChange={set('headlinePart1')}     placeholder="I Help Brands" />
          <Field label="Highlight (indigo)" value={data.headlineHighlight}  onChange={set('headlineHighlight')}  placeholder="Rank Higher" />
          <Field label="Part 2"             value={data.headlinePart2}     onChange={set('headlinePart2')}     placeholder="& Write Better" />
        </div>
      </div>
      <Field label="Subtitle"                 value={data.subtitle}         onChange={set('subtitle') as (v: string) => void}         placeholder="SEO Expert & Professional Content Writer" />
      <Field label="Description"              value={data.description}      onChange={set('description') as (v: string) => void}      multiline placeholder="Short bio below subtitle…" />
      <Field label="Availability Badge Text"  value={data.availabilityText} onChange={set('availabilityText') as (v: string) => void} placeholder="Currently Available for Freelance" />
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Primary CTA Button"   value={data.ctaPrimaryText}   onChange={set('ctaPrimaryText') as (v: string) => void}   placeholder="Book a Free Call" />
        <Field label="Secondary CTA Button" value={data.ctaSecondaryText} onChange={set('ctaSecondaryText') as (v: string) => void} placeholder="View My Work" />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <NumField label="Projects Count"   value={data.statsProjects} onChange={n => onChange({ ...data, statsProjects: n })} />
        <NumField label="Clients Count"    value={data.statsClients}  onChange={n => onChange({ ...data, statsClients: n })} />
        <NumField label="Years Experience" value={data.statsYears}    onChange={n => onChange({ ...data, statsYears: n })} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Rating Badge Text"     value={data.badgeRating}     onChange={set('badgeRating') as (v: string) => void}     placeholder="5.0 Client Rating" />
        <Field label="Rating Badge Subtext"  value={data.badgeReviews}    onChange={set('badgeReviews') as (v: string) => void}    placeholder="120+ reviews" />
        <Field label="Traffic Badge Text"    value={data.badgeTraffic}    onChange={set('badgeTraffic') as (v: string) => void}    placeholder="300% Avg Traffic" />
        <Field label="Traffic Badge Subtext" value={data.badgeTrafficSub} onChange={set('badgeTrafficSub') as (v: string) => void} placeholder="Growth guaranteed" />
      </div>
      <ImageField label="Hero Photo" value={data.photoUrl} onChange={set('photoUrl') as (v: string) => void} />
    </div>
  );
}

function AboutEditor({ data, onChange }: { data: ContentMap['about']; onChange: (d: ContentMap['about']) => void }) {
  const set = (k: keyof typeof data) => (v: string) => onChange({ ...data, [k]: v });
  const setSkills = (skills: typeof data.skills) => onChange({ ...data, skills });
  const addSkill    = () => setSkills([...data.skills, { label: 'New Skill', level: 80 }]);
  const removeSkill = (i: number) => setSkills(data.skills.filter((_, idx) => idx !== i));
  const updateSkill = (i: number, field: 'label' | 'level', val: string | number) =>
    setSkills(data.skills.map((s, idx) => idx === i ? { ...s, [field]: val } : s));

  return (
    <div className="space-y-5">
      <Field label="Section Heading"  value={data.heading}          onChange={set('heading')}          multiline placeholder="The SEO & Content Expert…" />
      <Field label="Bio Paragraph 1"  value={data.bio1}             onChange={set('bio1')}             multiline placeholder="I'm Ali Raza — …" />
      <Field label="Bio Paragraph 2"  value={data.bio2}             onChange={set('bio2')}             multiline placeholder="From technical SEO audits…" />
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Experience Badge" value={data.experienceBadge} onChange={set('experienceBadge')} placeholder="5+ Years Experience" />
        <Field label="CV Button Text"   value={data.cvButtonText}    onChange={set('cvButtonText')}    placeholder="Download CV" />
      </div>
      <ImageField label="Profile Photo" value={data.photoUrl} onChange={set('photoUrl')} />
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className={labelCls + ' mb-0'}>Skills</p>
          <button onClick={addSkill} className="text-xs text-[#6366F1] font-bold hover:underline">+ Add Skill</button>
        </div>
        <div className="space-y-3">
          {data.skills.map((skill, i) => (
            <div key={i} className="flex items-center gap-3 bg-[#F8FAFC] dark:bg-[#0F172A]/60 rounded-xl p-3 border border-[#E2E8F0] dark:border-[#334155]">
              <input type="text" value={skill.label} onChange={e => updateSkill(i, 'label', e.target.value)}
                className={inputCls + ' flex-1'} placeholder="Skill name" />
              <div className="flex items-center gap-2 shrink-0">
                <input type="range" min={1} max={100} value={skill.level}
                  onChange={e => updateSkill(i, 'level', Number(e.target.value))} className="w-24 accent-[#6366F1]" />
                <span className="text-sm font-bold text-[#6366F1] w-8 text-right">{skill.level}%</span>
              </div>
              <button onClick={() => removeSkill(i)} className="text-[#94A3B8] hover:text-red-500 text-lg leading-none transition shrink-0">×</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PricingEditor({ data, onChange }: { data: ContentMap['pricing']; onChange: (d: ContentMap['pricing']) => void }) {
  const setMeta = (k: 'sectionLabel' | 'heading' | 'description') => (v: string) => onChange({ ...data, [k]: v });
  const updatePlan    = (i: number, k: string, v: unknown) =>
    onChange({ ...data, plans: data.plans.map((p, idx) => idx === i ? { ...p, [k]: v } : p) });
  const updateFeature = (pi: number, fi: number, v: string) =>
    onChange({ ...data, plans: data.plans.map((p, idx) => idx === pi ? { ...p, features: p.features.map((f, fIdx) => fIdx === fi ? v : f) } : p) });
  const addFeature    = (pi: number) =>
    onChange({ ...data, plans: data.plans.map((p, idx) => idx === pi ? { ...p, features: [...p.features, 'New feature'] } : p) });
  const removeFeature = (pi: number, fi: number) =>
    onChange({ ...data, plans: data.plans.map((p, idx) => idx === pi ? { ...p, features: p.features.filter((_, fIdx) => fIdx !== fi) } : p) });

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Section Label" value={data.sectionLabel} onChange={setMeta('sectionLabel')} />
        <Field label="Heading"       value={data.heading}      onChange={setMeta('heading')} />
      </div>
      <Field label="Description" value={data.description} onChange={setMeta('description')} multiline />
      {data.plans.map((plan, pi) => (
        <div key={pi} className={`rounded-2xl border p-5 space-y-4 ${plan.highlight ? 'border-[#6366F1]/40 bg-[#6366F1]/5' : 'border-[#E2E8F0] dark:border-[#334155]'}`}>
          <div className="flex items-center justify-between">
            <p className="font-bold text-[#0F172A] dark:text-white text-sm">{plan.name} Plan</p>
            <label className="flex items-center gap-2 text-xs text-[#94A3B8] cursor-pointer">
              <input type="checkbox" checked={plan.highlight} onChange={e => updatePlan(pi, 'highlight', e.target.checked)} className="rounded accent-[#6366F1]" />
              Highlighted (Most Popular)
            </label>
          </div>
          <div className="grid sm:grid-cols-4 gap-3">
            <Field label="Plan Name" value={plan.name}   onChange={v => updatePlan(pi, 'name', v)} />
            <Field label="Price"     value={plan.price}  onChange={v => updatePlan(pi, 'price', v)}  placeholder="$499" />
            <Field label="Period"    value={plan.period} onChange={v => updatePlan(pi, 'period', v)} placeholder="/month" />
            <Field label="Badge"     value={plan.badge}  onChange={v => updatePlan(pi, 'badge', v)}  placeholder="Most Popular" />
          </div>
          <Field label="Tagline"        value={plan.tagline} onChange={v => updatePlan(pi, 'tagline', v)} />
          <Field label="CTA Button Text" value={plan.cta}    onChange={v => updatePlan(pi, 'cta', v)}    placeholder="Get Started" />
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className={labelCls + ' mb-0'}>Features</p>
              <button onClick={() => addFeature(pi)} className="text-xs text-[#6366F1] font-bold hover:underline">+ Add</button>
            </div>
            <div className="space-y-2">
              {plan.features.map((f, fi) => (
                <div key={fi} className="flex items-center gap-2">
                  <input type="text" value={f} onChange={e => updateFeature(pi, fi, e.target.value)} className={inputCls + ' flex-1'} />
                  <button onClick={() => removeFeature(pi, fi)} className="text-[#94A3B8] hover:text-red-500 text-lg leading-none shrink-0">×</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function FaqEditor({ data, onChange }: { data: ContentMap['faq']; onChange: (d: ContentMap['faq']) => void }) {
  const setMeta    = (k: 'sectionLabel' | 'heading' | 'description') => (v: string) => onChange({ ...data, [k]: v });
  const updateItem = (i: number, k: 'q' | 'a', v: string) =>
    onChange({ ...data, items: data.items.map((item, idx) => idx === i ? { ...item, [k]: v } : item) });
  const addItem    = () => onChange({ ...data, items: [...data.items, { q: 'New question?', a: 'Answer here.' }] });
  const removeItem = (i: number) => onChange({ ...data, items: data.items.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Section Label" value={data.sectionLabel} onChange={setMeta('sectionLabel')} />
        <Field label="Heading"       value={data.heading}      onChange={setMeta('heading')} />
        <Field label="Description"   value={data.description}  onChange={setMeta('description')} />
      </div>
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className={labelCls + ' mb-0'}>FAQ Items</p>
          <button onClick={addItem} className="text-xs text-[#6366F1] font-bold hover:underline">+ Add Question</button>
        </div>
        <div className="space-y-4">
          {data.items.map((item, i) => (
            <div key={i} className="bg-[#F8FAFC] dark:bg-[#0F172A]/60 rounded-xl p-4 border border-[#E2E8F0] dark:border-[#334155] space-y-3">
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#6366F1]/10 text-[#6366F1] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                <div className="flex-1 space-y-2">
                  <input    type="text" value={item.q} onChange={e => updateItem(i, 'q', e.target.value)} className={inputCls}    placeholder="Question…" />
                  <textarea            value={item.a} onChange={e => updateItem(i, 'a', e.target.value)} rows={2} className={textareaCls} placeholder="Answer…" />
                </div>
                <button onClick={() => removeItem(i)} className="text-[#94A3B8] hover:text-red-500 text-lg leading-none shrink-0 mt-0.5">×</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ContactEditor({ data, onChange }: { data: ContentMap['contact']; onChange: (d: ContentMap['contact']) => void }) {
  const set        = (k: keyof typeof data) => (v: string) => onChange({ ...data, [k]: v });
  const updateStep = (i: number, v: string) => onChange({ ...data, trustSteps: data.trustSteps.map((s, idx) => idx === i ? v : s) });
  const addStep    = () => onChange({ ...data, trustSteps: [...data.trustSteps, 'New step.'] });
  const removeStep = (i: number) => onChange({ ...data, trustSteps: data.trustSteps.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Section Label" value={data.sectionLabel} onChange={set('sectionLabel')} />
        <Field label="Heading"       value={data.heading}      onChange={set('heading')} />
      </div>
      <Field label="Description" value={data.description} onChange={set('description')} multiline />
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Email"          value={data.email}        onChange={set('email')} />
        <Field label="WhatsApp Display" value={data.whatsapp}   onChange={set('whatsapp')} />
        <Field label="Location"       value={data.location}     onChange={set('location')} />
        <Field label="Response Time"  value={data.responseTime} onChange={set('responseTime')} />
        <Field label="LinkedIn URL"   value={data.linkedin}     onChange={set('linkedin')} />
        <Field label="Twitter URL"    value={data.twitter}      onChange={set('twitter')} />
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className={labelCls + ' mb-0'}>"What Happens Next" Steps</p>
          <button onClick={addStep} className="text-xs text-[#6366F1] font-bold hover:underline">+ Add Step</button>
        </div>
        <div className="space-y-2">
          {data.trustSteps.map((step, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#6366F1] text-white text-[10px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              <input type="text" value={step} onChange={e => updateStep(i, e.target.value)} className={inputCls + ' flex-1'} />
              <button onClick={() => removeStep(i)} className="text-[#94A3B8] hover:text-red-500 text-lg leading-none shrink-0">×</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TestimonialsEditor({ data, onChange }: { data: ContentMap['testimonials']; onChange: (d: ContentMap['testimonials']) => void }) {
  const updateItem = (i: number, k: string, v: string | number) =>
    onChange({ items: data.items.map((item, idx) => idx === i ? { ...item, [k]: v } : item) });
  const addItem    = () => onChange({ items: [...data.items, { id: Date.now(), name: 'Client Name', company: 'Company', rating: 5, quote: 'Great work!' }] });
  const removeItem = (i: number) => onChange({ items: data.items.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className={labelCls + ' mb-0'}>Testimonials</p>
        <button onClick={addItem} className="text-xs text-[#6366F1] font-bold hover:underline">+ Add Testimonial</button>
      </div>
      {data.items.map((item, i) => (
        <div key={i} className="bg-[#F8FAFC] dark:bg-[#0F172A]/60 rounded-xl p-4 border border-[#E2E8F0] dark:border-[#334155] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#94A3B8] uppercase tracking-widest">Testimonial {i + 1}</span>
            <button onClick={() => removeItem(i)} className="text-[#94A3B8] hover:text-red-500 text-sm font-bold">Remove</button>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <Field label="Name"          value={item.name}    onChange={v => updateItem(i, 'name', v)} />
            <Field label="Company / Role" value={item.company} onChange={v => updateItem(i, 'company', v)} />
            <div>
              <label className={labelCls}>Rating (1–5)</label>
              <input type="number" min={1} max={5} value={item.rating}
                onChange={e => updateItem(i, 'rating', Number(e.target.value))} className={inputCls} />
            </div>
          </div>
          <Field label="Quote" value={item.quote} onChange={v => updateItem(i, 'quote', v)} multiline />
        </div>
      ))}
    </div>
  );
}

function TickerEditor({ data, onChange }: { data: ContentMap['ticker']; onChange: (d: ContentMap['ticker']) => void }) {
  const update = (i: number, v: string) => onChange({ items: data.items.map((item, idx) => idx === i ? v : item) });
  const add    = () => onChange({ items: [...data.items, '🎉 New ticker message'] });
  const remove = (i: number) => onChange({ items: data.items.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className={labelCls + ' mb-0'}>Ticker Messages (scrolling banner at the top of every page)</p>
        <button onClick={add} className="text-xs text-[#6366F1] font-bold hover:underline">+ Add Message</button>
      </div>
      {data.items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="text-[#94A3B8] text-xs w-5 text-right shrink-0">{i + 1}</span>
          <input type="text" value={item} onChange={e => update(i, e.target.value)} className={inputCls + ' flex-1'} />
          <button onClick={() => remove(i)} className="text-[#94A3B8] hover:text-red-500 text-lg leading-none shrink-0">×</button>
        </div>
      ))}
      <p className="text-[#94A3B8] text-xs pt-1">Tip: start with an emoji for visual appeal, e.g. "⭐ message here"</p>
    </div>
  );
}

/* ─── Section registry ─────────────────────────────────────────── */
type SectionKey = keyof ContentMap;
const SECTIONS: { key: SectionKey; label: string; icon: string; description: string }[] = [
  { key: 'global',       label: 'Global Settings', icon: '⚙️', description: 'Name, email, phone, social links, Calendly URL' },
  { key: 'hero',         label: 'Hero Section',    icon: '🏠', description: 'Headline, subtitle, stats, photo, CTA buttons' },
  { key: 'about',        label: 'About Section',   icon: '👤', description: 'Bio, skills, profile photo, CV button' },
  { key: 'pricing',      label: 'Pricing Plans',   icon: '💰', description: 'Plan names, prices, features, CTA buttons' },
  { key: 'faq',          label: 'FAQ',             icon: '❓', description: 'Questions and answers accordion' },
  { key: 'contact',      label: 'Contact Section', icon: '✉️', description: 'Contact info, social links, trust steps' },
  { key: 'testimonials', label: 'Testimonials',    icon: '⭐', description: 'Client quotes, names, companies' },
  { key: 'ticker',       label: 'Ticker Banner',   icon: '📢', description: 'Scrolling social proof messages at top' },
];

/* ─── Main CMS Tab ─────────────────────────────────────────────── */
export default function AdminContentTab() {
  const [activeSection, setActiveSection] = useState<SectionKey>('global');
  const [content,    setContent]    = useState<ContentMap>(defaultContent);
  const [saving,     setSaving]     = useState(false);
  const [saved,      setSaved]      = useState(false);
  const [error,      setError]      = useState('');
  const [loadError,  setLoadError]  = useState('');

  useEffect(() => {
    fetch('/api/admin/content', { credentials: 'include' })
      .then(r => r.json())
      .then((data: Partial<ContentMap>) => {
        setContent(prev => ({
          ...prev,
          ...Object.fromEntries(
            Object.entries(data).map(([k, v]) => [k, { ...(prev as Record<string, unknown>)[k] as object, ...(v as object) }])
          ),
        }) as ContentMap);
      })
      .catch(() => setLoadError('Could not load saved content — showing defaults.'));
  }, []);

  const handleChange = useCallback((section: SectionKey, data: unknown) => {
    setContent(prev => ({ ...prev, [section]: data }));
    setSaved(false);
  }, []);

  const save = async () => {
    setSaving(true); setError(''); setSaved(false);
    try {
      const res = await fetch(`/api/admin/content/${activeSection}`, {
        method: 'PUT', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content[activeSection]),
      });
      if (!res.ok) throw new Error('Save failed');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally { setSaving(false); }
  };

  const renderEditor = () => {
    switch (activeSection) {
      case 'global':       return <GlobalEditor       data={content.global}       onChange={d => handleChange('global', d)} />;
      case 'hero':         return <HeroEditor         data={content.hero}         onChange={d => handleChange('hero', d)} />;
      case 'about':        return <AboutEditor        data={content.about}        onChange={d => handleChange('about', d)} />;
      case 'pricing':      return <PricingEditor      data={content.pricing}      onChange={d => handleChange('pricing', d)} />;
      case 'faq':          return <FaqEditor          data={content.faq}          onChange={d => handleChange('faq', d)} />;
      case 'contact':      return <ContactEditor      data={content.contact}      onChange={d => handleChange('contact', d)} />;
      case 'testimonials': return <TestimonialsEditor data={content.testimonials} onChange={d => handleChange('testimonials', d)} />;
      case 'ticker':       return <TickerEditor       data={content.ticker}       onChange={d => handleChange('ticker', d)} />;
      default:             return null;
    }
  };

  const current = SECTIONS.find(s => s.key === activeSection)!;

  return (
    <div className="flex gap-6 min-h-[600px]">

      {/* ── Sidebar ── */}
      <aside className="w-56 shrink-0">
        <nav className="space-y-1">
          {SECTIONS.map(s => (
            <button key={s.key} onClick={() => { setActiveSection(s.key); setSaved(false); setError(''); }}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all flex items-center gap-3 ${
                activeSection === s.key
                  ? 'bg-[#6366F1] text-white shadow-md shadow-indigo-200 dark:shadow-indigo-900/30'
                  : 'text-[#334155] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]/30 hover:text-[#0F172A] dark:hover:text-white'
              }`}>
              <span className="text-base leading-none">{s.icon}</span>
              <span className="leading-tight">{s.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* ── Editor panel ── */}
      <div className="flex-1 min-w-0">
        {loadError && (
          <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 rounded-xl px-4 py-3 text-sm mb-4">
            ⚠️ {loadError}
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-[#0F172A] dark:text-white font-extrabold text-lg flex items-center gap-2">
              <span>{current.icon}</span> {current.label}
            </h2>
            <p className="text-[#94A3B8] text-sm mt-0.5">{current.description}</p>
          </div>
          <div className="flex items-center gap-3">
            {saved && (
              <span className="text-emerald-600 dark:text-emerald-400 text-sm font-bold flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Saved!
              </span>
            )}
            {error && <span className="text-red-500 text-sm">{error}</span>}
            <button onClick={save} disabled={saving}
              className="bg-[#6366F1] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-700 transition disabled:opacity-60 flex items-center gap-2">
              {saving ? (
                <><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>Saving…</>
              ) : 'Save Changes'}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-6">
          {renderEditor()}
        </div>

        <p className="text-[#94A3B8] text-xs mt-4 text-center">
          Changes are saved to the database and go live on the website immediately after saving.
        </p>
      </div>
    </div>
  );
}
