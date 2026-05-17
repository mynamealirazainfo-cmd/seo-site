import { useState, useEffect, useCallback } from 'react';
import {
  FaEnvelope, FaEnvelopeOpen, FaStar, FaRegStar, FaTrash, FaReply,
  FaSearch, FaInbox, FaChevronLeft, FaExternalLinkAlt, FaFilter,
  FaCheck, FaBriefcase, FaDollarSign, FaClock,
} from 'react-icons/fa';
import { HiOutlineRefresh } from 'react-icons/hi';

/* ─── Types ─────────────────────────────────────────────────── */
interface Submission {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  projectType: string | null;
  budget: string | null;
  isRead: boolean;
  isStarred: boolean;
  createdAt: string;
}
interface Pagination { total: number; page: number; limit: number; pages: number; }

/* ─── Relative time ─────────────────────────────────────────── */
function relTime(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)   return 'just now';
  if (m < 60)  return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24)  return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7)   return `${d}d ago`;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/* ─── Avatar initials ───────────────────────────────────────── */
function Avatar({ name }: { name: string }) {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const colors = [
    'from-[#6366F1] to-violet-500', 'from-emerald-400 to-teal-500',
    'from-rose-400 to-pink-500',    'from-amber-400 to-orange-500',
    'from-sky-400 to-blue-500',     'from-purple-400 to-fuchsia-500',
  ];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shrink-0 text-white text-sm font-bold shadow-sm`}>
      {initials}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════ */
export default function AdminContactsTab() {
  const [items,      setItems]      = useState<Submission[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [unread,     setUnread]     = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [page,       setPage]       = useState(1);
  const [filter,     setFilter]     = useState<'all' | 'unread' | 'starred'>('all');
  const [q,          setQ]          = useState('');
  const [selected,   setSelected]   = useState<Submission | null>(null);
  const [deleting,   setDeleting]   = useState<number | null>(null);
  const [toast,      setToast]      = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20', filter, q });
      const res = await fetch(`/api/admin/contacts?${params}`, { credentials: 'include' });
      const data = await res.json();
      setItems(data.submissions ?? []);
      setPagination(data.pagination ?? null);
      setUnread(data.unreadCount ?? 0);
    } finally {
      setLoading(false);
    }
  }, [page, filter, q]);

  useEffect(() => { load(); }, [load]);

  /* Open a submission — marks it read immediately in UI + API */
  const openItem = async (item: Submission) => {
    setSelected(item);
    if (!item.isRead) {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, isRead: true } : i));
      setUnread(u => Math.max(0, u - 1));
      await fetch(`/api/admin/contacts/${item.id}`, { method: 'GET', credentials: 'include' });
    }
  };

  /* Toggle starred */
  const toggleStar = async (e: React.MouseEvent, item: Submission) => {
    e.stopPropagation();
    const next = !item.isStarred;
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, isStarred: next } : i));
    if (selected?.id === item.id) setSelected(s => s ? { ...s, isStarred: next } : s);
    await fetch(`/api/admin/contacts/${item.id}`, {
      method: 'PATCH', credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isStarred: next }),
    });
  };

  /* Toggle read/unread */
  const toggleRead = async (e: React.MouseEvent, item: Submission) => {
    e.stopPropagation();
    const next = !item.isRead;
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, isRead: next } : i));
    setUnread(u => next ? Math.max(0, u - 1) : u + 1);
    await fetch(`/api/admin/contacts/${item.id}`, {
      method: 'PATCH', credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isRead: next }),
    });
  };

  /* Delete */
  const deleteItem = async (id: number) => {
    setDeleting(id);
    try {
      await fetch(`/api/admin/contacts/${id}`, { method: 'DELETE', credentials: 'include' });
      setItems(prev => prev.filter(i => i.id !== id));
      if (selected?.id === id) setSelected(null);
      if (!items.find(i => i.id === id)?.isRead) setUnread(u => Math.max(0, u - 1));
      showToast('Submission deleted');
    } finally {
      setDeleting(null); }
  };

  /* Reply mailto */
  const replyTo = (item: Submission) => {
    window.location.href = `mailto:${item.email}?subject=Re: ${encodeURIComponent(item.subject)}`;
  };

  /* ── Detail panel ── */
  if (selected) return (
    <div className="max-w-3xl">
      {/* Back + actions */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => setSelected(null)}
          className="flex items-center gap-2 text-sm text-[#94A3B8] hover:text-[#6366F1] font-semibold transition-colors">
          <FaChevronLeft size={11} /> Back to Inbox
        </button>
        <div className="flex items-center gap-2">
          <button onClick={e => toggleStar(e, selected)}
            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all duration-200 ${selected.isStarred ? 'bg-amber-400 text-white border-amber-400' : 'border-[#E2E8F0] dark:border-[#334155] text-[#94A3B8] hover:text-amber-400 hover:border-amber-300 bg-white dark:bg-[#1E293B]'}`}>
            {selected.isStarred ? <FaStar size={13} /> : <FaRegStar size={13} />}
          </button>
          <button onClick={e => toggleRead(e, selected)}
            title={selected.isRead ? 'Mark as unread' : 'Mark as read'}
            className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#94A3B8] hover:text-[#6366F1] hover:border-[#6366F1] bg-white dark:bg-[#1E293B] transition-all duration-200">
            {selected.isRead ? <FaEnvelope size={13} /> : <FaEnvelopeOpen size={13} />}
          </button>
          <button onClick={() => deleteItem(selected.id)} disabled={deleting === selected.id}
            className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#94A3B8] hover:text-rose-500 hover:border-rose-300 bg-white dark:bg-[#1E293B] transition-all duration-200 disabled:opacity-40">
            <FaTrash size={12} />
          </button>
          <button onClick={() => replyTo(selected)}
            className="flex items-center gap-2 bg-[#6366F1] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all duration-200 shadow-sm hover:shadow-md">
            <FaReply size={11} /> Reply
          </button>
        </div>
      </div>

      {/* Message card */}
      <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden shadow-sm">
        {/* Top gradient bar */}
        <div className="h-1.5 bg-gradient-to-r from-[#6366F1] via-violet-500 to-purple-500" />

        <div className="p-7">
          {/* Header */}
          <div className="flex items-start gap-4 mb-6">
            <Avatar name={selected.name} />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-extrabold text-[#0F172A] dark:text-white text-base leading-tight">{selected.name}</h2>
                  <a href={`mailto:${selected.email}`}
                    className="text-[#6366F1] text-sm hover:underline flex items-center gap-1 mt-0.5">
                    {selected.email} <FaExternalLinkAlt size={9} />
                  </a>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[#94A3B8] text-xs flex items-center gap-1 justify-end">
                    <FaClock size={9} /> {relTime(selected.createdAt)}
                  </p>
                  <p className="text-[#CBD5E1] text-[10px] mt-0.5">
                    {new Date(selected.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Subject */}
          <h3 className="font-bold text-[#0F172A] dark:text-white text-xl mb-5 leading-snug">{selected.subject}</h3>

          {/* Meta badges */}
          {(selected.projectType || selected.budget) && (
            <div className="flex flex-wrap gap-2 mb-5">
              {selected.projectType && (
                <div className="flex items-center gap-1.5 bg-[#6366F1]/8 border border-[#6366F1]/15 text-[#6366F1] rounded-full px-3 py-1 text-xs font-semibold">
                  <FaBriefcase size={9} /> {selected.projectType}
                </div>
              )}
              {selected.budget && (
                <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-full px-3 py-1 text-xs font-semibold">
                  <FaDollarSign size={9} /> {selected.budget}
                </div>
              )}
            </div>
          )}

          {/* Divider */}
          <div className="h-px bg-[#E2E8F0] dark:bg-[#334155] mb-5" />

          {/* Message body */}
          <div className="text-[#334155] dark:text-[#94A3B8] text-[15px] leading-[1.85] whitespace-pre-wrap">
            {selected.message}
          </div>
        </div>

        {/* Reply CTA footer */}
        <div className="border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0F172A]/40 px-7 py-4 flex items-center justify-between">
          <p className="text-[#94A3B8] text-xs">
            Reply directly to <span className="font-semibold text-[#334155] dark:text-white">{selected.name}</span> at <span className="text-[#6366F1]">{selected.email}</span>
          </p>
          <button onClick={() => replyTo(selected)}
            className="flex items-center gap-2 bg-[#6366F1] text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition shadow-sm">
            <FaReply size={11} /> Reply to {selected.name.split(' ')[0]}
          </button>
        </div>
      </div>
    </div>
  );

  /* ── Inbox list view ── */
  return (
    <div className="relative">

      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-6 z-[100] bg-[#0F172A] text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 animate-fade-in">
          <FaCheck size={12} className="text-emerald-400" /> {toast}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" size={12} />
          <input type="text" value={q} onChange={e => { setQ(e.target.value); setPage(1); }}
            placeholder="Search by name, email or subject…"
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#E2E8F0] dark:border-[#334155] rounded-xl bg-white dark:bg-[#1E293B] text-[#334155] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/15 transition" />
        </div>

        {/* Filter pills */}
        <div className="flex gap-1.5 bg-[#F1F5F9] dark:bg-[#1E293B] rounded-xl p-1 items-center border border-[#E2E8F0] dark:border-[#334155]">
          <FaFilter size={9} className="text-[#94A3B8] ml-1.5" />
          {(['all', 'unread', 'starred'] as const).map(f => (
            <button key={f} onClick={() => { setFilter(f); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all duration-200 ${filter === f ? 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white shadow-sm' : 'text-[#94A3B8] hover:text-[#334155] dark:hover:text-white'}`}>
              {f}{f === 'unread' && unread > 0 ? ` (${unread})` : ''}
            </button>
          ))}
        </div>

        {/* Refresh */}
        <button onClick={load}
          className="w-10 h-10 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] flex items-center justify-center text-[#94A3B8] hover:text-[#6366F1] hover:border-[#6366F1] transition">
          <HiOutlineRefresh size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Stats row */}
      {pagination && (
        <div className="flex items-center gap-4 mb-4">
          <p className="text-xs text-[#94A3B8]">
            <span className="font-bold text-[#334155] dark:text-white">{pagination.total}</span> enquir{pagination.total === 1 ? 'y' : 'ies'}
            {unread > 0 && <> · <span className="font-bold text-[#6366F1]">{unread} unread</span></>}
          </p>
        </div>
      )}

      {/* List */}
      <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-52 gap-3">
            <svg className="animate-spin h-6 w-6 text-[#6366F1]" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <p className="text-[#94A3B8] text-sm">Loading inbox…</p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 gap-3 text-[#94A3B8]">
            <div className="w-16 h-16 rounded-2xl bg-[#F1F5F9] dark:bg-[#0F172A] flex items-center justify-center">
              <FaInbox size={26} className="opacity-40" />
            </div>
            <p className="font-semibold text-sm">
              {filter !== 'all' ? `No ${filter} messages` : q ? 'No results found' : 'No enquiries yet'}
            </p>
            <p className="text-xs text-center max-w-[220px] leading-relaxed opacity-70">
              {filter !== 'all' ? 'Try switching to "All" to see everything.' : 'Contact form submissions will appear here.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#F1F5F9] dark:divide-[#334155]">
            {items.map(item => (
              <li key={item.id}
                onClick={() => openItem(item)}
                className={`group flex items-center gap-4 px-5 py-4 cursor-pointer transition-all duration-150 ${item.isRead ? 'hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/40' : 'bg-[#6366F1]/3 dark:bg-[#6366F1]/5 hover:bg-[#6366F1]/6 dark:hover:bg-[#6366F1]/10'}`}>

                {/* Unread dot */}
                <div className="w-2 shrink-0 flex justify-center">
                  {!item.isRead && <div className="w-2 h-2 rounded-full bg-[#6366F1]" />}
                </div>

                {/* Avatar */}
                <Avatar name={item.name} />

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2 mb-0.5">
                    <span className={`text-sm truncate ${item.isRead ? 'text-[#334155] dark:text-[#94A3B8] font-medium' : 'text-[#0F172A] dark:text-white font-bold'}`}>
                      {item.name}
                    </span>
                    <span className="text-[10px] text-[#94A3B8] shrink-0">{relTime(item.createdAt)}</span>
                  </div>
                  <p className={`text-sm truncate mb-0.5 ${item.isRead ? 'text-[#94A3B8]' : 'text-[#334155] dark:text-[#CBD5E1] font-semibold'}`}>
                    {item.subject}
                  </p>
                  <p className="text-xs text-[#94A3B8] truncate leading-relaxed">{item.message.slice(0, 100)}{item.message.length > 100 ? '…' : ''}</p>
                  {(item.projectType || item.budget) && (
                    <div className="flex gap-1.5 mt-1.5">
                      {item.projectType && <span className="text-[9px] bg-[#6366F1]/8 text-[#6366F1] rounded-full px-2 py-0.5 font-semibold">{item.projectType}</span>}
                      {item.budget && <span className="text-[9px] bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 rounded-full px-2 py-0.5 font-semibold">{item.budget}</span>}
                    </div>
                  )}
                </div>

                {/* Row actions (visible on hover) */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button onClick={e => toggleStar(e, item)} title={item.isStarred ? 'Unstar' : 'Star'}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-150 ${item.isStarred ? 'text-amber-400' : 'text-[#CBD5E1] hover:text-amber-400'}`}>
                    {item.isStarred ? <FaStar size={11} /> : <FaRegStar size={11} />}
                  </button>
                  <button onClick={e => toggleRead(e, item)} title={item.isRead ? 'Mark unread' : 'Mark read'}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-[#CBD5E1] hover:text-[#6366F1] transition-colors">
                    {item.isRead ? <FaEnvelope size={11} /> : <FaEnvelopeOpen size={11} />}
                  </button>
                  <button onClick={e => { e.stopPropagation(); deleteItem(item.id); }} disabled={deleting === item.id}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-[#CBD5E1] hover:text-rose-500 transition-colors disabled:opacity-40">
                    <FaTrash size={10} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-[#94A3B8] text-xs">Page {pagination.page} of {pagination.pages} · {pagination.total} total</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] text-[#334155] dark:text-white text-sm font-semibold disabled:opacity-40 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A] transition bg-white dark:bg-[#1E293B]">
              ← Prev
            </button>
            <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages}
              className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] text-[#334155] dark:text-white text-sm font-semibold disabled:opacity-40 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A] transition bg-white dark:bg-[#1E293B]">
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
