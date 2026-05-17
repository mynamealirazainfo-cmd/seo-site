import { useState, useEffect, useCallback, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  FaUsers, FaUserCheck, FaUserMinus, FaCalendarWeek,
  FaDownload, FaSignOutAlt, FaLock, FaEye, FaEyeSlash,
  FaChartLine, FaSearch, FaChevronLeft, FaChevronRight,
  FaArrowUp, FaPaperPlane, FaEnvelope, FaCheckCircle,
  FaExclamationTriangle, FaBold, FaItalic, FaLink, FaEdit,
} from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';
import AdminContentTab    from './AdminContentTab';
import AdminBlogTab       from './AdminBlogTab';
import AdminContactsTab   from './AdminContactsTab';
import AdminPortfolioTab  from './AdminPortfolioTab';

/* ─── Types ─────────────────────────────────────────────────── */
interface Stats {
  total: number; active: number; unsubscribed: number;
  thisWeek: number; thisMonth: number;
  daily: { day: string; signups: number }[];
}
interface Subscriber {
  id: number; email: string; firstName: string | null;
  status: 'active' | 'unsubscribed'; source: string | null;
  welcomeSent: boolean; subscribedAt: string;
}
interface Pagination { total: number; page: number; limit: number; pages: number; }

type BroadcastState = 'compose' | 'confirm' | 'sending' | 'done' | 'error';

/* ─── Mini SVG chart ─────────────────────────────────────────── */
function SparkChart({ data }: { data: { day: string; signups: number }[] }) {
  if (!data.length) return null;
  const W = 900, H = 160, PAD = 8;
  const max = Math.max(...data.map(d => d.signups), 1);
  const pts = data.map((d, i) => {
    const x = PAD + (i / (data.length - 1)) * (W - PAD * 2);
    const y = H - PAD - ((d.signups / max) * (H - PAD * 2));
    return `${x},${y}`;
  });
  const area = `M${pts[0]} L${pts.join(' L')} L${PAD + (W - PAD * 2)},${H - PAD} L${PAD},${H - PAD} Z`;
  const labelIdxs = [0, 6, 12, 18, 24, 29].filter(i => i < data.length);
  return (
    <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full h-40" preserveAspectRatio="none">
      <defs>
        <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366F1" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#6366F1" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map(f => (
        <line key={f} x1={PAD} y1={PAD + (1-f)*(H-PAD*2)} x2={W-PAD} y2={PAD + (1-f)*(H-PAD*2)}
          stroke="#E2E8F0" strokeWidth="0.5" strokeDasharray="4 4" />
      ))}
      <path d={area} fill="url(#cg)" />
      <polyline points={pts.join(' ')} fill="none" stroke="#6366F1" strokeWidth="2.5"
        strokeLinejoin="round" strokeLinecap="round" />
      {data.map((d, i) => {
        const x = PAD + (i / (data.length - 1)) * (W - PAD * 2);
        const y = H - PAD - ((d.signups / max) * (H - PAD * 2));
        return d.signups > 0
          ? <circle key={i} cx={x} cy={y} r="3" fill="#6366F1" stroke="#fff" strokeWidth="1.5" />
          : null;
      })}
      {labelIdxs.map(i => {
        const x = PAD + (i / (data.length - 1)) * (W - PAD * 2);
        return (
          <text key={i} x={x} y={H + 18} textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="system-ui">
            {data[i]!.day.slice(5)}
          </text>
        );
      })}
    </svg>
  );
}

/* ─── Stat Card ──────────────────────────────────────────────── */
function StatCard({ icon, label, value, sub, color }: {
  icon: React.ReactNode; label: string; value: number | string; sub?: string; color?: string;
}) {
  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 flex items-start gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color ?? 'bg-[#6366F1]/10 text-[#6366F1]'}`}>
        {icon}
      </div>
      <div>
        <p className="text-[#94A3B8] text-xs uppercase tracking-widest font-bold mb-1">{label}</p>
        <p className="text-[#0F172A] dark:text-white text-2xl font-extrabold leading-none">{value}</p>
        {sub && <p className="text-[#94A3B8] text-xs mt-1">{sub}</p>}
      </div>
    </div>
  );
}

/* ─── Email preview builder (mirrors server logic) ───────────── */
function buildPreviewHtml(subject: string, body: string, previewText: string) {
  const paragraphs = body
    .split(/\n{2,}/)
    .map(p => p.trim()).filter(Boolean)
    .map(p => `<p style="margin:0 0 16px;color:#334155;font-size:15px;line-height:1.75;">${
      p.replace(/\n/g, '<br>')
       .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
       .replace(/\*(.+?)\*/g, '<em>$1</em>')
       .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" style="color:#6366F1;text-decoration:none;">$1</a>')
    }</p>`)
    .join('');
  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
${previewText ? `<div style="display:none;max-height:0;overflow:hidden;">${previewText}</div>` : ''}
</head>
<body style="margin:0;padding:0;background:#F1F5F9;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#F1F5F9;padding:24px 12px;">
  <tr><td align="center">
    <table width="520" cellpadding="0" cellspacing="0" style="max-width:520px;width:100%;">
      <tr><td style="background:linear-gradient(135deg,#6366F1 0%,#8B5CF6 100%);border-radius:14px 14px 0 0;padding:26px 30px 22px;text-align:center;">
        <div style="width:42px;height:42px;background:rgba(255,255,255,.2);border-radius:10px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:10px;">
          <span style="color:#fff;font-size:20px;font-weight:800;font-family:Georgia,serif;">A</span>
        </div>
        <h1 style="margin:0;color:#fff;font-size:20px;font-weight:800;">${subject || 'Your subject line'}</h1>
      </td></tr>
      <tr><td style="background:#fff;padding:30px;border-left:1px solid #E2E8F0;border-right:1px solid #E2E8F0;">
        <p style="margin:0 0 16px;color:#334155;font-size:15px;line-height:1.75;">Hey there,</p>
        ${paragraphs || '<p style="margin:0;color:#CBD5E1;font-size:15px;font-style:italic;">Your email body will appear here…</p>'}
      </td></tr>
      <tr><td style="background:#F8FAFC;border:1px solid #E2E8F0;border-top:0;border-radius:0 0 14px 14px;padding:16px 30px;text-align:center;">
        <p style="margin:0 0 4px;color:#94A3B8;font-size:11px;">You're receiving this because you subscribed to Ali Raza's newsletter.</p>
        <p style="margin:0;color:#94A3B8;font-size:11px;"><a href="#" style="color:#6366F1;text-decoration:none;">Unsubscribe</a> · Ali Raza · SEO &amp; Content Writer</p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
}

/* ─── Broadcast tab ──────────────────────────────────────────── */
function BroadcastTab({ activeCount }: { activeCount: number }) {
  const [subject,     setSubject]     = useState('');
  const [previewText, setPreviewText] = useState('');
  const [body,        setBody]        = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [bState,      setBState]      = useState<BroadcastState>('compose');
  const [result,      setResult]      = useState<{ sent: number; failed: number; testOnly?: boolean } | null>(null);
  const [errMsg,      setErrMsg]      = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const previewHtml = buildPreviewHtml(subject, body, previewText);

  /* Formatting helpers */
  const wrap = (before: string, after: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart, end = el.selectionEnd;
    const sel = body.slice(start, end) || 'text';
    const next = body.slice(0, start) + before + sel + after + body.slice(end);
    setBody(next);
    setTimeout(() => { el.focus(); el.setSelectionRange(start + before.length, start + before.length + sel.length); }, 0);
  };

  const sendBroadcast = async (testOnly: boolean) => {
    setBState('sending');
    try {
      const res = await fetch('/api/admin/broadcast', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, previewText, body, testOnly }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Broadcast failed');
      setResult(data);
      setBState('done');
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Something went wrong');
      setBState('error');
    }
  };

  const reset = () => { setBState('compose'); setResult(null); setErrMsg(''); };

  const inputCls = 'w-full bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] rounded-xl px-4 py-3 text-sm text-[#334155] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 transition-all';

  /* ── Done state ── */
  if (bState === 'done' && result) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
          <FaCheckCircle className="text-emerald-500" size={36} />
        </div>
        <h2 className="text-[#0F172A] dark:text-white text-2xl font-extrabold mb-2">
          {result.testOnly ? 'Test sent!' : 'Broadcast sent! 🎉'}
        </h2>
        <p className="text-[#94A3B8] text-sm mb-6">
          {result.testOnly
            ? 'A test email was sent to your Gmail inbox.'
            : `Successfully delivered to ${result.sent} subscriber${result.sent !== 1 ? 's' : ''}.${result.failed ? ` ${result.failed} failed.` : ''}`}
        </p>
        <div className={`grid gap-3 mb-8 ${result.testOnly ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {!result.testOnly && (
            <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl p-4 text-center">
              <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{result.sent}</p>
              <p className="text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-widest mt-1">Delivered</p>
            </div>
          )}
          {result.failed > 0 && (
            <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-2xl p-4 text-center">
              <p className="text-3xl font-extrabold text-rose-500">{result.failed}</p>
              <p className="text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-widest mt-1">Failed</p>
            </div>
          )}
        </div>
        <button onClick={reset}
          className="bg-[#6366F1] text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition">
          Write Another Email
        </button>
      </div>
    );
  }

  /* ── Error state ── */
  if (bState === 'error') {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <div className="w-20 h-20 bg-rose-100 dark:bg-rose-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
          <FaExclamationTriangle className="text-rose-500" size={32} />
        </div>
        <h2 className="text-[#0F172A] dark:text-white text-xl font-extrabold mb-2">Something went wrong</h2>
        <p className="text-[#94A3B8] text-sm mb-6">{errMsg}</p>
        <button onClick={reset} className="bg-[#6366F1] text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition">
          Try Again
        </button>
      </div>
    );
  }

  /* ── Sending state ── */
  if (bState === 'sending') {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <div className="w-20 h-20 bg-[#6366F1]/10 rounded-full flex items-center justify-center mx-auto mb-5">
          <FaPaperPlane className="text-[#6366F1] animate-bounce" size={28} />
        </div>
        <h2 className="text-[#0F172A] dark:text-white text-xl font-extrabold mb-2">Sending…</h2>
        <p className="text-[#94A3B8] text-sm">Delivering to {activeCount} active subscribers. This may take a moment.</p>
        <div className="mt-6 flex justify-center">
          <svg className="animate-spin h-6 w-6 text-[#6366F1]" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
          </svg>
        </div>
      </div>
    );
  }

  /* ── Confirm modal ── */
  if (bState === 'confirm') {
    return (
      <div className="max-w-lg mx-auto py-8">
        <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-2xl p-6 mb-6">
          <div className="flex items-start gap-3">
            <FaExclamationTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
            <div>
              <p className="font-bold text-amber-800 dark:text-amber-400 text-sm">Ready to send to everyone?</p>
              <p className="text-amber-700 dark:text-amber-300/80 text-sm mt-1">
                This will send <strong>"{subject}"</strong> to all <strong>{activeCount} active subscribers</strong>. This cannot be undone.
              </p>
            </div>
          </div>
        </div>

        {/* Mini preview in confirm step */}
        <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-4 mb-6">
          <p className="text-[#94A3B8] text-xs font-bold uppercase tracking-widest mb-3">Email summary</p>
          <div className="space-y-2 text-sm">
            <div className="flex gap-2"><span className="text-[#94A3B8] w-20 shrink-0">Subject</span><span className="text-[#0F172A] dark:text-white font-medium">{subject}</span></div>
            {previewText && <div className="flex gap-2"><span className="text-[#94A3B8] w-20 shrink-0">Preview</span><span className="text-[#334155] dark:text-[#94A3B8]">{previewText}</span></div>}
            <div className="flex gap-2"><span className="text-[#94A3B8] w-20 shrink-0">Audience</span><span className="text-[#334155] dark:text-[#94A3B8]">{activeCount} active subscribers</span></div>
            <div className="flex gap-2"><span className="text-[#94A3B8] w-20 shrink-0">Length</span><span className="text-[#334155] dark:text-[#94A3B8]">{body.trim().split(/\s+/).length} words</span></div>
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={() => setBState('compose')}
            className="flex-1 border border-[#E2E8F0] dark:border-[#334155] text-[#334155] dark:text-white rounded-xl py-3 font-bold hover:bg-[#F8FAFC] dark:hover:bg-[#334155]/30 transition text-sm">
            ← Go Back
          </button>
          <button onClick={() => sendBroadcast(false)}
            className="flex-1 bg-[#6366F1] text-white rounded-xl py-3 font-bold hover:bg-indigo-700 transition text-sm flex items-center justify-center gap-2">
            <FaPaperPlane size={12} /> Confirm & Send
          </button>
        </div>
      </div>
    );
  }

  /* ── Compose ── */
  return (
    <div className={`grid gap-6 ${showPreview ? 'lg:grid-cols-2' : 'lg:grid-cols-1 max-w-3xl'}`}>

      {/* Left: editor */}
      <div className="space-y-5">
        {/* Audience pill */}
        <div className="flex items-center gap-2 bg-[#6366F1]/10 text-[#6366F1] rounded-full px-4 py-2 w-fit text-sm font-bold">
          <FaUsers size={12} />
          Sending to {activeCount} active subscriber{activeCount !== 1 ? 's' : ''}
        </div>

        {/* Subject */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-1.5">
            Subject Line <span className="text-rose-400">*</span>
          </label>
          <input type="text" value={subject} onChange={e => setSubject(e.target.value)}
            placeholder="e.g. How I ranked 47 blog posts in 30 days"
            className={inputCls} />
          <p className="text-[#94A3B8] text-xs mt-1">{subject.length}/200 chars — keep it under 60 for best open rates</p>
        </div>

        {/* Preview text */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-1.5">
            Preview Text <span className="text-[#94A3B8] font-normal normal-case tracking-normal">(inbox snippet)</span>
          </label>
          <input type="text" value={previewText} onChange={e => setPreviewText(e.target.value)}
            placeholder="The strategy behind the ranking — inside this email…"
            className={inputCls} />
        </div>

        {/* Body */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold uppercase tracking-widest text-[#94A3B8]">
              Email Body <span className="text-rose-400">*</span>
            </label>
            <div className="flex items-center gap-1">
              {[
                { icon: <FaBold size={10} />, title: 'Bold',   action: () => wrap('**', '**') },
                { icon: <FaItalic size={10} />, title: 'Italic', action: () => wrap('*', '*') },
                { icon: <FaLink size={10} />, title: 'Link',   action: () => wrap('[', '](https://)') },
              ].map(b => (
                <button key={b.title} type="button" onClick={b.action} title={b.title}
                  className="w-7 h-7 rounded-lg bg-[#F1F5F9] dark:bg-[#334155] text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#6366F1]/10 flex items-center justify-center transition">
                  {b.icon}
                </button>
              ))}
            </div>
          </div>
          <textarea
            ref={textareaRef}
            value={body}
            onChange={e => setBody(e.target.value)}
            placeholder={`Write your email here…\n\nUse double line breaks to separate paragraphs.\nSupports **bold**, *italic*, and [link text](https://url.com).\n\nThe greeting "Hey {name}," is added automatically.`}
            rows={14}
            className={`${inputCls} resize-y font-mono text-[13px] leading-relaxed`}
          />
          <p className="text-[#94A3B8] text-xs mt-1">{body.trim().split(/\s+/).filter(Boolean).length} words</p>
        </div>

        {/* Actions row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setShowPreview(p => !p)}
            className="flex items-center justify-center gap-2 border border-[#E2E8F0] dark:border-[#334155] text-[#334155] dark:text-white px-4 py-3 rounded-xl text-sm font-bold hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] transition">
            <FaEye size={12} /> {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>
          <button
            onClick={() => sendBroadcast(true)}
            disabled={!subject.trim() || !body.trim()}
            className="flex items-center justify-center gap-2 border border-[#6366F1] text-[#6366F1] px-4 py-3 rounded-xl text-sm font-bold hover:bg-[#6366F1]/5 transition disabled:opacity-40 disabled:cursor-not-allowed">
            <FaEnvelope size={12} /> Send Test to Me
          </button>
          <button
            onClick={() => setBState('confirm')}
            disabled={!subject.trim() || !body.trim() || activeCount === 0}
            className="flex-1 flex items-center justify-center gap-2 bg-[#6366F1] text-white px-4 py-3 rounded-xl text-sm font-bold hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900/30 transition disabled:opacity-40 disabled:cursor-not-allowed">
            <FaPaperPlane size={12} /> Send to {activeCount} Subscribers
          </button>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4">
          <p className="text-[#94A3B8] text-xs leading-relaxed">
            <strong className="text-[#334155] dark:text-white">Formatting tips:</strong> Use <code className="bg-[#E2E8F0] dark:bg-[#334155] px-1 rounded">**text**</code> for bold,
            {' '}<code className="bg-[#E2E8F0] dark:bg-[#334155] px-1 rounded">*text*</code> for italic,
            {' '}<code className="bg-[#E2E8F0] dark:bg-[#334155] px-1 rounded">[label](url)</code> for links.
            Separate paragraphs with a blank line. Each email is personalized with the subscriber's first name.
          </p>
        </div>
      </div>

      {/* Right: live preview */}
      {showPreview && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <FaEnvelope className="text-[#94A3B8]" size={12} />
            <span className="text-[#94A3B8] text-xs font-bold uppercase tracking-widest">Live Email Preview</span>
          </div>
          <div className="bg-[#E2E8F0] dark:bg-[#334155] rounded-2xl p-3">
            {/* Fake email client chrome */}
            <div className="bg-white dark:bg-[#1E293B] rounded-xl mb-2 px-4 py-2.5 border border-[#E2E8F0] dark:border-[#334155]">
              <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
                <span className="font-bold text-[#0F172A] dark:text-white truncate">{subject || 'Subject line'}</span>
              </div>
              <div className="text-[10px] text-[#94A3B8] mt-0.5 truncate">{previewText || 'Preview text appears here…'}</div>
            </div>
            <iframe
              title="Email preview"
              srcDoc={previewHtml}
              className="w-full rounded-xl border-0"
              style={{ height: 520 }}
              sandbox="allow-same-origin"
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Login screen ───────────────────────────────────────────── */
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [pw, setPw]     = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr]   = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setErr('');
    const res  = await fetch('/api/admin/login', {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pw }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) onLogin();
    else setErr(data.error ?? 'Invalid password');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-[#6366F1] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FaLock className="text-white" size={20} />
          </div>
          <h1 className="text-[#0F172A] dark:text-white text-2xl font-extrabold font-serif">Admin Dashboard</h1>
          <p className="text-[#94A3B8] text-sm mt-1">Ali Raza · Newsletter Management</p>
        </div>
        <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] shadow-lg p-6">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'} value={pw}
                  onChange={e => { setPw(e.target.value); setErr(''); }}
                  placeholder="Enter admin password"
                  className="w-full border border-[#E2E8F0] dark:border-[#334155] rounded-xl px-4 py-3 pr-11 text-sm bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20"
                  autoFocus
                />
                <button type="button" onClick={() => setShow(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#6366F1]">
                  {show ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
                </button>
              </div>
            </div>
            {err && <p className="text-red-500 text-sm">{err}</p>}
            <button type="submit" disabled={loading || !pw}
              className="w-full bg-[#6366F1] text-white rounded-xl py-3 font-bold hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2">
              {loading
                ? <><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Verifying…</>
                : 'Sign In →'}
            </button>
          </form>
        </div>
        <p className="text-center text-[#94A3B8] text-xs mt-4">
          Set the <code className="bg-[#E2E8F0] dark:bg-[#1E293B] px-1 rounded">ADMIN_PASSWORD</code> env var to enable access.
        </p>
      </div>
    </div>
  );
}

/* ─── Main dashboard ─────────────────────────────────────────── */
export default function AdminPage() {
  const [authed,      setAuthed]      = useState<boolean | null>(null);
  const [stats,       setStats]       = useState<Stats | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [pagination,  setPagination]  = useState<Pagination | null>(null);
  const [page,        setPage]        = useState(1);
  const [search,      setSearch]      = useState('');
  const [loading,     setLoading]     = useState(false);
  const [tab, setTab] = useState<'overview' | 'subscribers' | 'broadcast' | 'blog' | 'contacts' | 'portfolio' | 'content'>('overview');
  const [unreadContacts, setUnreadContacts] = useState(0);

  useEffect(() => {
    fetch('/api/admin/me', { credentials: 'include' })
      .then(r => r.json()).then(d => setAuthed(d.authed));
  }, []);

  useEffect(() => {
    if (!authed) return;
    fetch('/api/admin/stats', { credentials: 'include' })
      .then(r => r.json()).then(setStats);
  }, [authed]);

  useEffect(() => {
    if (!authed) return;
    const fetchUnread = () =>
      fetch('/api/admin/contacts?limit=1', { credentials: 'include' })
        .then(r => r.json()).then(d => setUnreadContacts(d.unreadCount ?? 0)).catch(() => {});
    fetchUnread();
    const id = setInterval(fetchUnread, 60_000);
    return () => clearInterval(id);
  }, [authed]);

  const loadSubscribers = useCallback(() => {
    if (!authed) return;
    setLoading(true);
    fetch(`/api/admin/subscribers?page=${page}&limit=20`, { credentials: 'include' })
      .then(r => r.json())
      .then(d => { setSubscribers(d.subscribers); setPagination(d.pagination); })
      .finally(() => setLoading(false));
  }, [authed, page]);

  useEffect(() => { if (tab === 'subscribers') loadSubscribers(); }, [tab, loadSubscribers]);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
    setAuthed(false);
  };

  const filtered = subscribers.filter(s =>
    !search || s.email.includes(search.toLowerCase()) ||
    (s.firstName ?? '').toLowerCase().includes(search.toLowerCase())
  );

  if (authed === null) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-[#6366F1]" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
        </svg>
      </div>
    );
  }

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] transition-colors duration-300">
      <Helmet><title>Admin · Newsletter Dashboard</title></Helmet>

      {/* Header */}
      <header className="bg-white dark:bg-[#1E293B] border-b border-[#E2E8F0] dark:border-[#334155] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#6366F1] rounded-lg flex items-center justify-center">
              <HiSparkles className="text-white" size={14} />
            </div>
            <div>
              <span className="font-extrabold text-[#0F172A] dark:text-white text-sm">Newsletter Admin</span>
              <span className="hidden sm:inline text-[#94A3B8] text-xs ml-2">· Ali Raza</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.open('/api/admin/subscribers/export', '_blank')}
              className="hidden sm:flex items-center gap-2 bg-[#6366F1]/10 text-[#6366F1] px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-[#6366F1]/20 transition">
              <FaDownload size={10} /> Export CSV
            </button>
            <button onClick={handleLogout}
              className="flex items-center gap-2 text-[#94A3B8] hover:text-red-500 text-xs font-bold transition px-2 py-1.5">
              <FaSignOutAlt size={12} /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Tabs */}
        <div className="flex gap-1 bg-[#E2E8F0] dark:bg-[#1E293B] rounded-xl p-1 mb-8 w-fit flex-wrap">
          {([
            { key: 'overview',     label: 'Overview',     icon: null },
            { key: 'subscribers',  label: 'Subscribers',  icon: null },
            { key: 'broadcast',    label: 'Broadcast',    icon: <FaPaperPlane size={10} /> },
            { key: 'contacts',     label: 'Enquiries',    icon: <FaEnvelope size={10} /> },
            { key: 'portfolio',    label: 'Portfolio',    icon: <HiSparkles size={12} /> },
            { key: 'blog',         label: 'Blog Posts',   icon: <FaEdit size={10} /> },
            { key: 'content',      label: 'Edit Content', icon: null },
          ] as const).map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-5 py-2 rounded-lg text-sm font-bold capitalize transition flex items-center gap-1.5 ${
                tab === t.key
                  ? 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white shadow-sm'
                  : 'text-[#94A3B8] hover:text-[#334155] dark:hover:text-white'
              }`}>
              {t.icon}
              {t.label}
              {t.key === 'contacts' && unreadContacts > 0 && (
                <span className="ml-0.5 min-w-[18px] h-[18px] rounded-full bg-[#6366F1] text-white text-[10px] font-black flex items-center justify-center px-1 leading-none">
                  {unreadContacts > 99 ? '99+' : unreadContacts}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Overview tab ── */}
        {tab === 'overview' && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard icon={<FaUsers size={16} />}        label="Total"        value={stats?.total ?? '—'}        sub="all time"         color="bg-[#6366F1]/10 text-[#6366F1]" />
              <StatCard icon={<FaUserCheck size={16} />}    label="Active"       value={stats?.active ?? '—'}       sub={stats ? `${Math.round((stats.active/Math.max(stats.total,1))*100)}% of total` : ''} color="bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600" />
              <StatCard icon={<FaCalendarWeek size={16} />} label="This Week"    value={stats?.thisWeek ?? '—'}     sub="new subscribers"  color="bg-blue-100 dark:bg-blue-500/20 text-blue-600" />
              <StatCard icon={<FaUserMinus size={16} />}    label="Unsubscribed" value={stats?.unsubscribed ?? '—'} sub={stats ? `${Math.round((stats.unsubscribed/Math.max(stats.total,1))*100)}% churn` : ''} color="bg-rose-100 dark:bg-rose-500/20 text-rose-500" />
            </div>
            <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-bold text-[#0F172A] dark:text-white text-base flex items-center gap-2">
                    <FaChartLine className="text-[#6366F1]" size={14} /> Subscriber Growth
                  </h2>
                  <p className="text-[#94A3B8] text-xs mt-0.5">Daily signups — last 30 days</p>
                </div>
                {stats && (
                  <div className="bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                    <FaArrowUp size={9} /> {stats.thisMonth} this month
                  </div>
                )}
              </div>
              {stats?.daily ? <SparkChart data={stats.daily} /> : (
                <div className="h-40 flex items-center justify-center text-[#94A3B8] text-sm">Loading chart…</div>
              )}
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: 'This Month', value: stats?.thisMonth ?? 0,  note: 'new signups' },
                { label: 'Avg / Week', value: stats ? Math.round(stats.thisMonth / 4.3) : 0, note: 'avg signups' },
                { label: 'Active Rate', value: stats ? `${Math.round((stats.active / Math.max(stats.total, 1)) * 100)}%` : '—', note: 'retention' },
              ].map(s => (
                <div key={s.label} className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 text-center">
                  <p className="text-[#94A3B8] text-xs uppercase tracking-widest font-bold mb-2">{s.label}</p>
                  <p className="text-[#0F172A] dark:text-white text-3xl font-extrabold">{s.value}</p>
                  <p className="text-[#94A3B8] text-xs mt-1">{s.note}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── Subscribers tab ── */}
        {tab === 'subscribers' && (
          <>
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <div className="relative flex-1">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" size={12} />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search by email or name…"
                  className="w-full pl-9 pr-4 py-2.5 text-sm border border-[#E2E8F0] dark:border-[#334155] rounded-xl bg-white dark:bg-[#1E293B] text-[#334155] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6366F1]" />
              </div>
              <button onClick={() => window.open('/api/admin/subscribers/export', '_blank')}
                className="flex items-center gap-2 bg-[#6366F1] text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition">
                <FaDownload size={12} /> Export CSV
              </button>
            </div>
            <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
              {loading ? (
                <div className="flex items-center justify-center h-40 text-[#94A3B8] text-sm">Loading…</div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-[#94A3B8]">
                  <FaUsers size={28} className="mb-2 opacity-30" />
                  <p className="text-sm">No subscribers yet</p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] dark:border-[#334155]">
                      {['Email', 'Name', 'Status', 'Source', 'Joined'].map(h => (
                        <th key={h} className="text-left px-5 py-3 text-[#94A3B8] text-xs font-bold uppercase tracking-widest">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#334155]">
                    {filtered.map(s => (
                      <tr key={s.id} className="hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/40 transition-colors">
                        <td className="px-5 py-3 font-medium text-[#0F172A] dark:text-white">{s.email}</td>
                        <td className="px-5 py-3 text-[#334155] dark:text-[#94A3B8]">{s.firstName || <span className="text-[#CBD5E1]">—</span>}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            s.status === 'active'
                              ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                              : 'bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400'
                          }`}>{s.status}</span>
                        </td>
                        <td className="px-5 py-3 text-[#94A3B8]">{s.source ?? '—'}</td>
                        <td className="px-5 py-3 text-[#94A3B8]">
                          {new Date(s.subscribedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            {pagination && pagination.pages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <p className="text-[#94A3B8] text-sm">Page {pagination.page} of {pagination.pages} · {pagination.total} total</p>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    className="w-9 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#334155] dark:text-white disabled:opacity-40 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A] transition">
                    <FaChevronLeft size={10} />
                  </button>
                  <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages}
                    className="w-9 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#334155] dark:text-white disabled:opacity-40 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A] transition">
                    <FaChevronRight size={10} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── Broadcast tab ── */}
        {tab === 'broadcast' && (
          <BroadcastTab activeCount={stats?.active ?? 0} />
        )}

        {/* ── Contacts / Enquiries tab ── */}
        {tab === 'contacts' && (
          <AdminContactsTab />
        )}

        {/* ── Portfolio tab ── */}
        {tab === 'portfolio' && (
          <AdminPortfolioTab />
        )}

        {/* ── Blog tab ── */}
        {tab === 'blog' && (
          <AdminBlogTab />
        )}

        {/* ── Content tab ── */}
        {tab === 'content' && (
          <AdminContentTab />
        )}
      </main>
    </div>
  );
}
