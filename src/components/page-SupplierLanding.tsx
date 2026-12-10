'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react';
;

const BENEFITS = [
  { icon: 'savings', title: 'Zero Listing Fees', desc: 'List as many products as you want. We only earn when you do.' },
  { icon: 'payments', title: 'Fortnightly Remittance', desc: 'Get paid every two weeks. Transparent statements. No surprises.' },
  { icon: 'groups', title: '10,000+ Trade Buyers', desc: 'Reach restaurants, hotels, retailers and hospitality businesses Australia-wide.' },
  { icon: 'api', title: 'EDI & API Integration', desc: 'Sync your stock and orders automatically via EDI, CSV feed, or our REST API.' },
  { icon: 'local_shipping', title: 'Blind Dropship', desc: 'We handle the customer. Your brand, your packaging. We never expose your margins.' },
  { icon: 'support_agent', title: 'Dedicated Onboarding', desc: 'A real person helps you list your first products and set up your feed.' },
];

const STEPS = [
  { num: '01', title: 'Apply Online', desc: 'Fill in your company details and product categories. Takes 5 minutes.' },
  { num: '02', title: 'Get Approved', desc: 'Our team reviews your ABN and catalog within 2 business days.' },
  { num: '03', title: 'Start Selling', desc: 'Products go live. Orders flow in. You dispatch and get paid fortnightly.' },
];

const CATEGORIES = ['Commercial Kitchen', 'Refrigeration', 'Furniture & Living', 'Bedding & Linen', 'Outdoor & Garden', 'Cleaning & Facilities', 'Tableware', 'Sporting Goods'];

const TESTIMONIALS = [
  { quote: 'We went from zero to $45K/month in wholesale revenue within 6 months. The EDI integration was seamless.', name: 'Michael T.', company: 'Polar Refrigeration Australia' },
  { quote: 'CostPlus100 is now our biggest wholesale channel. Fortnightly payments have transformed our cash flow.', name: 'Sarah K.', company: 'BedKraft Australia' },
  { quote: 'The blind dropship model meant we could list 500+ SKUs without any warehouse changes.', name: 'James L.', company: 'HomeDecor Direct' },
];

const FAQS = [
  { q: 'How much does it cost to list products?', a: 'Nothing. Listing is completely free. We take a small commission only on completed sales.' },
  { q: 'How often do I get paid?', a: 'Fortnightly — every two weeks — via direct bank transfer to your nominated BSB/account.' },
  { q: 'Do I need a warehouse or can I dropship?', a: 'Both work. You can dispatch from your own warehouse or dropship direct to customers. We accommodate both models.' },
  { q: 'How long does approval take?', a: 'Our onboarding team reviews all applications within 2 business days. You\'ll get an email either way.' },
  { q: 'Can I integrate my existing inventory system?', a: 'Yes. We support EDI, CSV product feeds, and a REST API. Our team will set this up for you.' },
  { q: 'What categories do you accept?', a: 'We actively source across 20+ categories. Apply and our team will assess fit — we turn very few suppliers away.' },
];

export function SupplierLanding() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#f8f9ff] font-sans">

      {/* Sticky Nav */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${scrolled ? 'bg-white shadow-md' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-extrabold text-[#004ac6] tracking-tight font-display">
            CostPlus100
          </Link>
          <div className="flex items-center gap-3 sm:gap-4">
            <Link href="/customer/login" className={`text-sm font-medium hidden sm:block ${scrolled ? 'text-[#0b1c30]' : 'text-white/90'} hover:underline`}>
              Already a supplier? Login
            </Link>
            <Link href="/register/supplier"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#006243] hover:bg-[#004d35] text-white text-sm font-bold rounded-lg transition-colors shadow-sm">
              Start Supplying
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ background: 'linear-gradient(135deg, #003d30 0%, #006243 60%, #0a7c56 100%)' }}
        className="pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div>
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-1.5 rounded-full text-white text-xs font-bold tracking-widest uppercase mb-6">
              🏭 Wholesale Supplier Program
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight font-display mb-6">
              Sell to 10,000+<br />trade buyers across<br />Australia
            </h1>
            <p className="text-green-100 text-lg leading-relaxed mb-8 max-w-lg">
              List your products on Australia's fastest-growing B2B wholesale marketplace. Zero listing fee. Fortnightly payments. EDI integration.
            </p>
            <div className="flex flex-wrap gap-3 mb-8">
              <Link href="/register/supplier"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#006243] font-bold text-sm rounded-xl hover:bg-green-50 transition-colors shadow-lg">
                Apply Now
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
              <button className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold text-sm rounded-xl transition-colors">
                <span className="material-symbols-outlined text-[18px]">play_circle</span>
                Watch how it works
              </button>
            </div>
            <div className="flex flex-wrap gap-4">
              {['ABN Verified', 'Fortnightly Remittance', 'Zero Listing Fee'].map(b => (
                <div key={b} className="flex items-center gap-1.5 text-green-100 text-sm">
                  <span className="material-symbols-outlined text-[16px] text-green-300">check_circle</span>
                  {b}
                </div>
              ))}
            </div>
          </div>

          {/* Right — Dashboard mockup */}
          <div className="flex justify-center lg:justify-end">
            <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 relative">
              {/* New order chip */}
              <div className="absolute -top-3 -right-3 bg-[#006243] text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 shadow-lg animate-pulse">
                <span className="material-symbols-outlined text-[14px]">notifications</span>
                New order received
              </div>

              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs font-semibold text-[#434655] uppercase tracking-wide">Supplier Dashboard</p>
                  <p className="text-sm font-bold text-[#0b1c30]">Your Business</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#eff4ff] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px] text-[#004ac6]">storefront</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { label: 'Total Revenue', value: '$48,320', icon: 'payments', color: '#006243' },
                  { label: 'Orders / Month', value: '142', icon: 'shopping_bag', color: '#004ac6' },
                  { label: 'Products Live', value: '86', icon: 'inventory_2', color: '#7c3aed' },
                ].map(s => (
                  <div key={s.label} className="bg-[#f8f9ff] rounded-xl p-3 text-center">
                    <span className="material-symbols-outlined text-[20px]" style={{ color: s.color }}>{s.icon}</span>
                    <p className="text-base font-extrabold text-[#0b1c30] mt-1">{s.value}</p>
                    <p className="text-[10px] text-[#434655] leading-tight">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-xs font-semibold text-[#434655]">Monthly target progress</p>
                  <p className="text-xs font-bold text-[#006243]">78%</p>
                </div>
                <div className="h-2 bg-[#dce9ff] rounded-full overflow-hidden">
                  <div className="h-full bg-[#006243] rounded-full" style={{ width: '78%' }} />
                </div>
              </div>

              <div className="space-y-2">
                {[
                  { label: 'Order #CP-8841 — Shipped', time: '2 min ago', icon: 'local_shipping' },
                  { label: 'Payment $2,840 — Processed', time: '1 hr ago', icon: 'payments' },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2.5 p-2.5 bg-[#f8f9ff] rounded-lg">
                    <span className="material-symbols-outlined text-[16px] text-[#006243]">{item.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#0b1c30] truncate">{item.label}</p>
                      <p className="text-[10px] text-[#434655]">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="bg-[#0b1c30] py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { num: '10,000+', label: 'Active Trade Buyers' },
            { num: '30,000+', label: 'Products Listed' },
            { num: '$2.4M+', label: 'Processed Monthly' },
            { num: '48hr', label: 'Average Payment' },
          ].map(s => (
            <div key={s.label}>
              <p className="text-3xl sm:text-4xl font-extrabold text-white font-display">{s.num}</p>
              <p className="text-sm text-slate-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-bold tracking-widest uppercase text-[#006243] mb-2">Why CostPlus100</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0b1c30] font-display">Everything you need to grow<br className="hidden sm:block" /> your wholesale business</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {BENEFITS.map(b => (
              <div key={b.title} className="bg-white rounded-2xl p-6 border border-[#dce9ff] hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-[#eff4ff] flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-[24px] text-[#006243]">{b.icon}</span>
                </div>
                <h3 className="text-base font-bold text-[#0b1c30] mb-2">{b.title}</h3>
                <p className="text-sm text-[#434655] leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 sm:px-6 bg-[#eff4ff]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-bold tracking-widest uppercase text-[#006243] mb-2">Simple process</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0b1c30] font-display">Start selling in 3 simple steps</h2>
          </div>
          <div className="relative flex flex-col lg:flex-row gap-8 lg:gap-0">
            {/* Connecting line on desktop */}
            <div className="hidden lg:block absolute top-10 left-[calc(16.6%+1rem)] right-[calc(16.6%+1rem)] h-0.5 bg-[#dce9ff]" />

            {STEPS.map((step, i) => (
              <div key={step.num} className="flex-1 flex flex-col items-center text-center px-4 relative">
                <div className="relative mb-5">
                  <span className="absolute -top-3 -left-3 text-5xl font-extrabold text-[#dce9ff] select-none font-display leading-none">{step.num}</span>
                  <div className="relative z-10 w-16 h-16 rounded-full bg-[#006243] flex items-center justify-center shadow-lg">
                    <span className="material-symbols-outlined text-[28px] text-white">
                      {i === 0 ? 'edit_note' : i === 1 ? 'verified_user' : 'rocket_launch'}
                    </span>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-[#0b1c30] mb-2">{step.title}</h3>
                <p className="text-sm text-[#434655] leading-relaxed max-w-xs">{step.desc}</p>
                {i < STEPS.length - 1 && (
                  <div className="lg:hidden flex justify-center mt-6">
                    <span className="material-symbols-outlined text-[28px] text-[#006243]">arrow_downward</span>
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link href="/register/supplier"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#006243] hover:bg-[#004d35] text-white font-bold text-sm rounded-xl transition-colors shadow-md">
              Apply Now — It's Free
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs font-bold tracking-widest uppercase text-[#006243] mb-2">What we source</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0b1c30] font-display mb-10">Categories we actively source</h2>
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            {CATEGORIES.map(cat => (
              <span key={cat} className="px-4 py-2 bg-[#eff4ff] text-[#004ac6] text-sm font-semibold rounded-full border border-[#dce9ff]">
                {cat}
              </span>
            ))}
          </div>
          <p className="text-sm text-[#434655]">
            Don't see your category?{' '}
            <Link href="/register/supplier" className="text-[#006243] font-semibold hover:underline">
              Apply anyway
            </Link>{' '}
            — we review all applications.
          </p>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6 bg-[#0b1c30]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-bold tracking-widest uppercase text-green-400 mb-2">Supplier stories</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-display">What suppliers say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="bg-white/5 border border-white/10 rounded-2xl p-6 border-l-4 border-l-[#006243]" style={{ borderLeftWidth: '4px', borderLeftColor: '#006243' }}>
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-[#f59e0b] text-lg">★</span>
                  ))}
                </div>
                <p className="text-slate-200 text-sm leading-relaxed mb-5 italic">"{t.quote}"</p>
                <div>
                  <p className="text-white font-bold text-sm">{t.name}</p>
                  <p className="text-slate-400 text-xs">{t.company}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-bold tracking-widest uppercase text-[#006243] mb-2">Got questions?</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0b1c30] font-display">Frequently asked questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl border border-[#dce9ff] overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-[#f8f9ff] transition-colors"
                >
                  <span className="text-sm font-bold text-[#0b1c30]">{faq.q}</span>
                  <span className={`material-symbols-outlined text-[20px] text-[#006243] flex-shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`}>
                    expand_more
                  </span>
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5 text-sm text-[#434655] leading-relaxed border-t border-[#eff4ff] pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section style={{ background: 'linear-gradient(135deg, #003d30 0%, #006243 100%)' }} className="py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-display mb-4">
            Ready to reach 10,000+ trade buyers?
          </h2>
          <p className="text-green-100 text-lg mb-8">
            Join Australia's fastest-growing B2B wholesale platform. Free to list. No lock-in.
          </p>
          <Link href="/register/supplier"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#006243] font-extrabold text-base rounded-xl hover:bg-green-50 transition-colors shadow-xl mb-6">
            Apply to Become a Supplier
            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </Link>
          <p className="text-green-200 text-sm">
            Questions? Email{' '}
            <a href="mailto:supplier@costplus100.com.au" className="text-white font-semibold hover:underline">
              supplier@costplus100.com.au
            </a>
            {' '}or call{' '}
            <a href="tel:1300000000" className="text-white font-semibold hover:underline">1300 XXX XXX</a>
          </p>
        </div>
      </section>
    </div>
  );
}
