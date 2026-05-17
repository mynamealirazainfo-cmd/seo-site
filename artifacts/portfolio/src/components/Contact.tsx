import { useState } from 'react';
import { FaEnvelope, FaMapMarkerAlt, FaClock, FaLinkedin, FaTwitter, FaCheck, FaWhatsapp } from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';
import { useSiteContent } from '../context/SiteContentContext';

const projectTypes = ['SEO Audit', 'Keyword Research', 'On-Page SEO', 'Technical SEO', 'Content Strategy', 'Blog Writing', 'Full-Service SEO', 'Other'];
const budgetRanges = ['Under $500', '$500 – $1,000', '$1,000 – $3,000', '$3,000 – $5,000', '$5,000+', 'Not sure yet'];
const inputClass = 'w-full border border-[#E2E8F0] dark:border-[#334155] rounded-xl px-4 py-3 text-[#334155] dark:text-white bg-white dark:bg-[#0F172A] text-sm focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 transition-all placeholder:text-[#94A3B8]';
const selectClass = 'w-full border border-[#E2E8F0] dark:border-[#334155] rounded-xl px-4 py-3 text-[#334155] dark:text-white bg-white dark:bg-[#0F172A] text-sm focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 transition-all appearance-none cursor-pointer';

export default function Contact() {
  const { content } = useSiteContent();
  const c = content.contact;

  const [form, setForm] = useState({ name: '', email: '', projectType: '', budget: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true); setError('');
    try {
      // ⚠️ IMPORTANT: Web3Forms is required to bypass Gmail spam filters.
      // Get your free key at https://web3forms.com and paste it here:
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          ...form,
          access_key: "37c1873d-4e8f-467f-9636-d378963299c0",
          subject: `New Portfolio Inquiry from ${form.name}`
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.message || d.error || 'Please double check your Web3Forms Access Key is placed in Contact.tsx');
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally { setSending(false); }
  };

  const contactDetails = [
    { icon: <FaEnvelope className="text-[#6366F1]" size={15} />, label: 'Email', value: c.email, href: `mailto:${c.email}` },
    { icon: <FaWhatsapp className="text-[#6366F1]" size={15} />, label: 'WhatsApp', value: c.whatsapp, href: `https://wa.me/${c.whatsapp.replace(/\D/g, '')}` },
    { icon: <FaMapMarkerAlt className="text-[#6366F1]" size={15} />, label: 'Location', value: c.location },
    { icon: <FaClock className="text-[#6366F1]" size={15} />, label: 'Response Time', value: c.responseTime },
  ];

  return (
    <section id="contact" className="py-24 bg-white dark:bg-[#0F172A] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-start">

          <div data-aos="fade-right" data-aos-duration="700">
            <p className="text-[#6366F1] text-sm tracking-widest font-semibold uppercase mb-3">{c.sectionLabel}</p>
            <h2 className="font-serif text-4xl font-bold text-[#0F172A] dark:text-white mb-4 leading-tight">{c.heading}</h2>
            <p className="text-[#334155] dark:text-[#94A3B8] leading-relaxed mb-10 text-sm">{c.description}</p>

            <div className="space-y-4 mb-10">
              {contactDetails.map(item => (
                <div key={item.label} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#6366F1]/10 dark:bg-[#6366F1]/20 flex items-center justify-center shrink-0">{item.icon}</div>
                  <div>
                    <div className="text-[10px] text-[#94A3B8] uppercase tracking-widest font-bold">{item.label}</div>
                    {item.href ? (
                      <a href={item.href} className="text-[#334155] dark:text-[#94A3B8] font-medium text-sm hover:text-[#6366F1] dark:hover:text-[#6366F1] transition-colors">{item.value}</a>
                    ) : (
                      <div className="text-[#334155] dark:text-[#94A3B8] font-medium text-sm">{item.value}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 mb-10">
              <a href={c.linkedin} aria-label="LinkedIn" className="w-10 h-10 rounded-full bg-[#6366F1]/10 dark:bg-[#6366F1]/20 flex items-center justify-center text-[#6366F1] hover:bg-[#6366F1] hover:text-white transition-all duration-200">
                <FaLinkedin size={15} />
              </a>
              <a href={c.twitter} aria-label="Twitter" className="w-10 h-10 rounded-full bg-[#6366F1]/10 dark:bg-[#6366F1]/20 flex items-center justify-center text-[#6366F1] hover:bg-[#6366F1] hover:text-white transition-all duration-200">
                <FaTwitter size={15} />
              </a>
            </div>

            <div className="bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-4">What happens next</p>
              <ol className="space-y-3">
                {c.trustSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#6366F1] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                    <span className="text-[#334155] dark:text-[#94A3B8] text-xs leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div data-aos="fade-left" data-aos-delay="100" data-aos-duration="700">
            <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl shadow-sm p-8">
              {submitted ? (
                <div className="text-center py-14">
                  <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
                    <FaCheck className="text-emerald-500" size={30} />
                  </div>
                  <h3 className="font-bold text-[#0F172A] dark:text-white text-xl mb-2">Message Sent!</h3>
                  <p className="text-[#334155] dark:text-[#94A3B8] text-sm mb-1">Thanks for reaching out. I'll get back to you within 24 hours.</p>
                  <p className="text-[#94A3B8] text-xs mb-8">Check your inbox — a confirmation is on its way.</p>
                  <button onClick={() => { setSubmitted(false); setForm({ name: '', email: '', projectType: '', budget: '', subject: '', message: '' }); }} className="text-[#6366F1] text-sm font-semibold hover:underline">
                    Send another message →
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="flex items-center gap-2 mb-6">
                    <HiSparkles className="text-[#6366F1]" size={18} />
                    <h3 className="font-bold text-[#0F172A] dark:text-white text-base">Start a conversation</h3>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#334155] dark:text-[#94A3B8] mb-1.5 uppercase tracking-wide" htmlFor="name">Full Name <span className="text-rose-400">*</span></label>
                      <input id="name" name="name" type="text" required value={form.name} onChange={handleChange} placeholder="Your name" className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334155] dark:text-[#94A3B8] mb-1.5 uppercase tracking-wide" htmlFor="email">Email Address <span className="text-rose-400">*</span></label>
                      <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" className={inputClass} />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#334155] dark:text-[#94A3B8] mb-1.5 uppercase tracking-wide" htmlFor="projectType">Project Type</label>
                      <div className="relative">
                        <select id="projectType" name="projectType" value={form.projectType} onChange={handleChange} className={selectClass}>
                          <option value="">Select a service…</option>
                          {projectTypes.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center"><svg className="w-4 h-4 text-[#94A3B8]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334155] dark:text-[#94A3B8] mb-1.5 uppercase tracking-wide" htmlFor="budget">Budget Range</label>
                      <div className="relative">
                        <select id="budget" name="budget" value={form.budget} onChange={handleChange} className={selectClass}>
                          <option value="">Select a range…</option>
                          {budgetRanges.map(b => <option key={b} value={b}>{b}</option>)}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center"><svg className="w-4 h-4 text-[#94A3B8]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334155] dark:text-[#94A3B8] mb-1.5 uppercase tracking-wide" htmlFor="subject">Subject <span className="text-rose-400">*</span></label>
                    <input id="subject" name="subject" type="text" required value={form.subject} onChange={handleChange} placeholder="e.g. SEO audit for my e-commerce store" className={inputClass} />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-[#334155] dark:text-[#94A3B8] uppercase tracking-wide" htmlFor="message">Message <span className="text-rose-400">*</span></label>
                      <span className={`text-[11px] font-medium tabular-nums ${form.message.length > 1000 ? 'text-rose-400' : 'text-[#94A3B8]'}`}>{form.message.length}/1000</span>
                    </div>
                    <textarea id="message" name="message" rows={5} required maxLength={1000} value={form.message} onChange={handleChange} placeholder="Tell me about your project, goals, and any specific challenges you're facing…" className={inputClass + ' resize-none'} />
                  </div>
                  {error && <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3 text-red-600 dark:text-red-400 text-sm flex items-start gap-2"><span className="shrink-0 mt-0.5">⚠️</span>{error}</div>}
                  <button type="submit" disabled={sending} className="w-full bg-[#6366F1] text-white rounded-xl py-4 font-semibold hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900/30 hover:scale-[1.01] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100">
                    {sending ? <span className="flex items-center justify-center gap-2"><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>Sending your message…</span> : 'Send Message →'}
                  </button>
                  <p className="text-center text-[#94A3B8] text-xs">🔒 Your details are never shared with third parties.</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
