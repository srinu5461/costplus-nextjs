'use client'
import Link from 'next/link'
import { useState, useRef } from 'react';
;
import { projectId, publicAnonKey } from '@/lib/supabase';

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-d1fbc049`;

export function SupplierRegister() {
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
    const fulfillment = (formRef.current?.querySelector('input[name=fulfillment]:checked') as HTMLInputElement)?.value || 'Not specified';
    const body = {
      name: fd.get('contactName') as string,
      email: fd.get('email') as string,
      phone: fd.get('phone') as string,
      type: 'supplier_application',
      message: `Company: ${fd.get('companyName')}\nABN: ${fd.get('abn')}\nSKU Count: ${fd.get('skuCount') || 'Not specified'}\nCategories: ${categories || 'Not specified'}\nFulfillment: ${fulfillment}\nAbout: ${fd.get('about') || ''}`,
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
          <span className="text-slate-800 font-medium">Become a Supplier</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-hidden">
          {/* Header band */}
          <div className="bg-emerald-700 px-8 py-6 text-white">
            <div className="inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-3">
              <span className="material-symbols-outlined text-[14px]">storefront</span>
              Supplier & Vendor Program
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Become a Supplier</h1>
            <p className="text-emerald-100 text-sm mt-1">
              List your products across Australia's fastest-growing B2B wholesale marketplace. Zero listing fee to start.
            </p>
          </div>

          {/* Benefits strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#E2E8F0]">
            {[
              { icon: 'people', label: '10,000+ Trade Buyers' },
              { icon: 'sync_alt', label: 'EDI / Order Sync' },
              { icon: 'payments', label: 'Fortnightly Remittance' },
              { icon: 'inventory_2', label: 'Zero Listing Fee' },
            ].map(b => (
              <div key={b.label} className="bg-white px-4 py-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-600 text-[18px]">{b.icon}</span>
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
                  Our supplier onboarding team will review your catalog and contact you within 2 business days.
                </p>
                <Link href="/" className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700 transition-colors">
                  Back to Homepage
                </Link>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Company / Brand Name *</label>
                    <input required name="companyName" type="text" placeholder="e.g. Polar Refrigeration Australia"
                      className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">ABN *</label>
                    <input required name="abn" type="text" placeholder="11-digit Australian Business Number"
                      className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Contact Name *</label>
                    <input required name="contactName" type="text" placeholder="Full name"
                      className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Business Email *</label>
                    <input required name="email" type="email" placeholder="sales@yourbrand.com.au"
                      className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Phone *</label>
                    <input required name="phone" type="tel" placeholder="0400 000 000"
                      className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Approx. SKU Count</label>
                    <select name="skuCount" className="w-full h-11 px-3 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500">
                      <option value="">Select range</option>
                      <option>Under 100 SKUs</option>
                      <option>100 – 500 SKUs</option>
                      <option>500 – 2,000 SKUs</option>
                      <option>2,000+ SKUs</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Product Categories</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {['Commercial Kitchen', 'Refrigeration', 'Furniture & Living', 'Bedding & Linen', 'Outdoor & Garden', 'Cleaning & Facilities', 'Footwear & Clothing', 'Tableware', 'Other'].map(cat => (
                      <label key={cat} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                        <input type="checkbox" value={cat} className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
                        {cat}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Fulfillment Method</label>
                  <div className="flex flex-wrap gap-3">
                    {['We dispatch from our warehouse', 'Dropship direct to customer', 'Both options available'].map(opt => (
                      <label key={opt} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                        <input type="radio" name="fulfillment" value={opt} className="text-emerald-600 focus:ring-emerald-500" />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Tell us about your products</label>
                  <textarea name="about" rows={3} placeholder="e.g. We manufacture commercial refrigeration units in Australia with a range of 50+ models..."
                    className="w-full px-3 py-2.5 border border-[#E2E8F0] rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-none" />
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm">
                  <span className="material-symbols-outlined text-[18px]">{loading ? 'hourglass_top' : 'send'}</span>
                  {loading ? 'Submitting…' : 'Submit Supplier Application'}
                </button>

                <p className="text-center text-xs text-slate-400">
                  Already a supplier?{' '}
                  <Link href="/customer/login" className="text-emerald-600 font-semibold hover:underline">Login to supplier portal</Link>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
