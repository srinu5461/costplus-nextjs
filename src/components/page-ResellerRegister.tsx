'use client'
import Link from 'next/link'
import { useState, useRef } from 'react';
;
import { projectId, publicAnonKey } from '@/lib/supabase';

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-d1fbc049`;

export function ResellerRegister() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const categories = Array.from(formRef.current?.querySelectorAll('input[type=checkbox]:checked') || [])
      .map((el: any) => el.value).join(', ');
    const body = {
      name: fd.get('contactName') as string,
      email: fd.get('email') as string,
      phone: fd.get('phone') as string,
      type: 'reseller_application',
      message: `Company: ${fd.get('companyName')}\nABN: ${fd.get('abn')}\nMonthly Volume: ${fd.get('volume') || 'Not specified'}\nCategories: ${categories || 'Not specified'}\nAbout: ${fd.get('about') || ''}`,
    };
    try {
      const res = await fetch(`${API_URL}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${publicAnonKey}` },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Submission failed');
      setSubmitted(true);
    } catch {
      setError('Failed to submit. Please try again or email us directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-6 pb-16">
      <div className="max-w-2xl mx-auto px-4">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
          <Link href="/" className="hover:text-[#2563EB]">Home</Link>
          <span>/</span>
          <span className="text-slate-800 font-medium">Become a Reseller</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-hidden">
          {/* Header band */}
          <div className="bg-[#2563EB] px-8 py-6 text-white">
            <div className="inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-3">
              <span className="material-symbols-outlined text-[14px]">badge</span>
              Trade & Reseller Program
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Become a Reseller</h1>
            <p className="text-blue-100 text-sm mt-1">
              Access wholesale pricing, blind dropship, and CSV catalog feeds across 30,000+ SKUs.
            </p>
          </div>

          {/* Benefits strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#E2E8F0]">
            {[
              { icon: 'percent', label: 'Wholesale Margins' },
              { icon: 'visibility_off', label: 'Blind Dropship' },
              { icon: 'api', label: 'Shopify / API Sync' },
              { icon: 'receipt_long', label: 'ATO Tax Invoice' },
            ].map(b => (
              <div key={b.label} className="bg-white px-4 py-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#2563EB] text-[18px]">{b.icon}</span>
                <span className="text-xs font-semibold text-slate-700">{b.label}</span>
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            {submitted ? (
              <div className="text-center py-8">
                <span className="material-symbols-outlined text-emerald-500 text-[48px]">check_circle</span>
                <h2 className="text-xl font-bold text-slate-800 mt-3">Application Received!</h2>
                <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto">
                  Our trade desk will review your ABN and contact you within 1 business day with your wholesale login.
                </p>
                <Link href="/" className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#2563EB] text-white text-sm font-semibold rounded-lg hover:bg-[#1D4ED8] transition-colors">
                  Back to Homepage
                </Link>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Business / Company Name *</label>
                    <input required name="companyName" type="text" placeholder="e.g. Sydney Hospitality Group Pty Ltd"
                      className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">ABN *</label>
                    <input required name="abn" type="text" placeholder="11-digit Australian Business Number"
                      className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Contact Name *</label>
                    <input required name="contactName" type="text" placeholder="Full name"
                      className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Business Email *</label>
                    <input required name="email" type="email" placeholder="purchasing@company.com.au"
                      className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Phone *</label>
                    <input required name="phone" type="tel" placeholder="0400 000 000"
                      className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Monthly Order Volume (Est.)</label>
                    <select name="volume" className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]">
                      <option value="">Select range</option>
                      <option>Under $5,000/month</option>
                      <option>$5,000 – $20,000/month</option>
                      <option>$20,000 – $100,000/month</option>
                      <option>$100,000+/month</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">What categories are you interested in?</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {['Commercial Kitchen', 'Refrigeration', 'Furniture & Living', 'Bedding & Linen', 'Outdoor & Garden', 'Cleaning & Facilities'].map(cat => (
                      <label key={cat} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                        <input type="checkbox" value={cat} className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]" />
                        {cat}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Tell us about your business</label>
                  <textarea name="about" rows={3} placeholder="e.g. We resell commercial catering equipment to restaurants in NSW via our online store..."
                    className="w-full px-3 py-2.5 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] resize-none" />
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full h-12 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-bold text-sm rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm">
                  <span className="material-symbols-outlined text-[18px]">{loading ? 'hourglass_top' : 'send'}</span>
                  {loading ? 'Submitting…' : 'Submit Reseller Application'}
                </button>

                <p className="text-center text-xs text-slate-400">
                  Already have an account?{' '}
                  <Link href="/customer/login" className="text-[#2563EB] font-semibold hover:underline">Login here</Link>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
