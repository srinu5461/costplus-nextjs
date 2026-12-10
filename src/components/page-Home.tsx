'use client'
import Link from 'next/link'
import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCMS } from '@/context/CMSContext';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/hooks/useProducts';
import { projectId, publicAnonKey } from '@/lib/supabase';

function isRealImage(url: string): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  return !lower.includes('placeholder') &&
    !lower.includes('no_selection') &&
    !lower.includes('noimage') &&
    !lower.includes('no-image') &&
    !lower.includes('default_image') &&
    !lower.includes('coming_soon');
}

const STATIC_SPOTLIGHT: any[] = [];
const STATIC_DSZ: any[] = [];

const GRAY_PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23F1F5F9'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%2394A3B8'%3ENo Image%3C/text%3E%3C/svg%3E";

const CLUSTERS = [
  { icon: 'restaurant', name: 'Commercial Kitchen & Hospitality', desc: 'Industrial gastronomy, food production line machinery, and HACCP certified cookware.', skus: '1,840', hub: 'Nisbets AU • Badgally Rd, Campbelltown NSW', tags: ['Refrigeration', 'Combi Ovens', 'Stainless Sinks', 'Commercial Dishwashers', 'Food Prep Mixers'], href: '/products?category=Refrigeration+%26+Freezers', accent: '#dbe1ff', textAccent: '#00174b' },
  { icon: 'chair', name: 'Home, Living & Furniture', desc: 'Dropship flatpack furniture collections — instant blind fulfillment, zero stock holding.', skus: '4,120', hub: 'Dropshipzone • Truganina VIC 3029', tags: ['Lounges & Sofas', 'Bedroom Suites', 'Dining Sets', 'Home Office', 'Ergonomic Desks'], href: '/products?importSource=dropshipzone&category=Furniture', accent: '#dae2fd', textAccent: '#131b2e' },
  { icon: 'kitchen', name: 'Commercial Appliances & Whitegoods', desc: 'MEPS-tested commercial refrigeration, bullet ice makers, glasswashers and air conditioning units.', skus: '950', hub: 'Dual Hub Linehaul Dispatch', tags: ['Upright Freezers', 'Ice Makers', 'Washing Machines', 'Air Treatment'], href: '/products?category=Cooking+%26+Combi+Ovens', accent: '#dce9ff', textAccent: '#004ac6' },
  { icon: 'hotel', name: 'Bedding & Hospitality Linen', desc: 'Hotel grade pocket spring mattresses, bed-in-a-box, anti-microbial linen — blind dropship ready.', skus: '1,220', hub: 'Dropshipzone • Truganina VIC 3029', tags: ['Euro Top Queen & King', 'Waterproof Protectors', 'Memory Foam Pillows', 'Hotel Bed Bases'], href: '/products?importSource=dropshipzone&category=Mattresses', accent: '#85f8c4', textAccent: '#002114' },
  { icon: 'sports_soccer', name: 'Sports, Fitness & Outdoors', desc: 'Home gym equipment, outdoor fitness, bicycles, and sporting goods — fast dropship fulfillment.', skus: '2,100', hub: 'Dropshipzone • Eastern Creek NSW 2766', tags: ['Home Gym', 'Treadmills', 'Bikes & Scooters', 'Outdoor Sports', 'Yoga & Pilates'], href: '/products?importSource=dropshipzone&category=Sports+%26+Fitness', accent: '#d1fae5', textAccent: '#064e3b' },
  { icon: 'devices', name: 'Electronics & Appliances', desc: 'Consumer electronics, smart home, kitchen appliances — ready for instant dropship dispatch.', skus: '3,500', hub: 'Dropshipzone • Truganina VIC 3029', tags: ['Smart TVs', 'Air Purifiers', 'Robot Vacuums', 'Kitchen Appliances', 'Smart Home'], href: '/products?importSource=dropshipzone&category=Electronics', accent: '#ede9fe', textAccent: '#3b0764' },
  { icon: 'sanitizer', name: 'Industrial Tools, Grounds & Hygiene', desc: 'Commercial site supplies, HACCP chemical sanitation stations, waste management bins, and high-pressure washers.', skus: '1,480', hub: 'Consolidated Consignment Dispatch', tags: ['HACCP Sanitation', 'Waste Management', 'Pressure Washers', 'Workshop Hardware'], href: '/products?category=Janitorial+%26+Cleaning', accent: '#dce9ff', textAccent: '#434655' },
  { icon: 'deck', name: 'Outdoor, Venue & Alfresco', desc: 'Commercial marquees, outdoor gas heaters, cafe alfresco tables and weatherproof bar seating.', skus: '1,060', hub: 'Dropshipzone • Eastern Creek NSW 2766', tags: ['Commercial Marquees', 'Patio Gas Heaters', 'Outdoor Seating', 'Beer Garden Tables'], href: '/products?importSource=dropshipzone&category=Outdoor', accent: '#dce9ff', textAccent: '#434655' },
  { icon: 'child_care', name: 'Baby, Kids & Toys', desc: 'Baby furniture, prams, toys, and kids room essentials — trusted brands, fast dropship.', skus: '1,800', hub: 'Dropshipzone • Truganina VIC 3029', tags: ['Prams & Strollers', 'Baby Furniture', 'Educational Toys', 'Kids Bedding', 'High Chairs'], href: '/products?importSource=dropshipzone&category=Baby+%26+Kids', accent: '#fce7f3', textAccent: '#831843' },
  { icon: 'pets', name: 'Pet Supplies & Accessories', desc: 'Beds, cages, feeders, grooming, and pet health products — blind dropship to your customers.', skus: '900', hub: 'Dropshipzone • Truganina VIC 3029', tags: ['Dog Beds & Crates', 'Cat Trees', 'Pet Feeders', 'Aquarium', 'Grooming'], href: '/products?importSource=dropshipzone&category=Pet+Supplies', accent: '#fef3c7', textAccent: '#78350f' },
  { icon: 'spa', name: 'Health, Beauty & Wellness', desc: 'Massage chairs, infrared saunas, beauty devices, and wellness products for home and spa.', skus: '1,200', hub: 'Dropshipzone • Eastern Creek NSW 2766', tags: ['Massage Chairs', 'Saunas', 'Beauty Devices', 'Supplements', 'Yoga & Meditation'], href: '/products?importSource=dropshipzone&category=Health+%26+Beauty', accent: '#fdf4ff', textAccent: '#4a044e' },
  { icon: 'tools', name: 'Tools, Hardware & Garden', desc: 'Power tools, garden equipment, storage solutions, and DIY hardware — bulk and dropship.', skus: '2,300', hub: 'Dropshipzone • Eastern Creek NSW 2766', tags: ['Power Tools', 'Garden Equipment', 'Storage', 'DIY Hardware', 'Ladders'], href: '/products?importSource=dropshipzone&category=Tools+%26+Hardware', accent: '#ecfdf5', textAccent: '#064e3b' },
];

export function Home() {
  let data: any, cmsLoading: boolean;
  try {
    const cms = useCMS();
    data = cms.data;
    cmsLoading = cms.loading;
  } catch {
    data = { products: [], categories: [], categoryTree: [], homepage: { hero: {}, features: [] }, header: {}, footer: {} };
    cmsLoading = false;
  }

  const { data: productsFromCDN } = useProducts();
  const { addToCart } = useCart();
  const [cardQtys, setCardQtys] = useState<Record<number, number>>({});
  const router = useRouter();

  const products: any[] = productsFromCDN || [];

  // Quote form state
  const [quoteType, setQuoteType] = useState('Commercial Kitchen Fitout');
  const [quoteData, setQuoteData] = useState({ company: '', abn: '', email: '', postcode: '', items: '' });
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);

  // ── Real brands ──
  const brandsWithImages = useMemo(() => {
    const map = new Map<string, { name: string; logo: string; productImage: string }>();
    for (const p of products) {
      const b = (p.brand || '').trim();
      if (!b) continue;
      const key = b.toLowerCase();
      const logo = isRealImage((p as any).brandLogoUrl) ? (p as any).brandLogoUrl : isRealImage((p as any).brandLogo) ? (p as any).brandLogo : '';
      const rawImg = p.image || p.mainImageUrl || '';
      const productImg = isRealImage(rawImg) ? rawImg : '';
      if (!map.has(key)) {
        map.set(key, { name: b, logo, productImage: productImg });
      } else {
        const existing = map.get(key)!;
        if (!existing.logo && logo) existing.logo = logo;
        if (!existing.productImage && productImg) existing.productImage = productImg;
      }
    }
    return Array.from(map.values()).filter(b => b.logo || b.productImage).slice(0, 20);
  }, [products]);

  // ── Product lists ──
  const commercialSpotlight = useMemo(() => {
    const withImage = products.filter((p: any) => p.importSource !== 'dropshipzone' && isRealImage(p.image || p.mainImageUrl || ''));
    const atosa = withImage.filter((p: any) => (p.brand || '').toLowerCase().includes('atosa'));
    const others = withImage.filter((p: any) => !(p.brand || '').toLowerCase().includes('atosa'));
    return [...atosa, ...others].slice(0, 3);
  }, [products]);

  const dszProducts = useMemo(() =>
    products.filter((p: any) => p.importSource === 'dropshipzone' && isRealImage(p.image || p.mainImageUrl || '')).slice(0, 3),
  [products]);

  const spotlightItems = commercialSpotlight.length > 0
    ? commercialSpotlight.map((p: any) => ({
        name: p.name, sku: p.sku || p.code || '', price: parseFloat(p.price || 0),
        brand: (p.brand || '').toUpperCase(),
        brandLogo: isRealImage(p.brandLogoUrl) ? p.brandLogoUrl : isRealImage(p.brandLogo) ? p.brandLogo : '',
        image: p.image || p.mainImageUrl || '',
        slug: p.slug || p.sku || p.code || p.id, raw: p, source: 'nisbets',
      }))
    : STATIC_SPOTLIGHT.map(p => ({ ...p, slug: '', raw: null, source: 'nisbets', brandLogo: '' }));

  const dropshipItems = dszProducts.length > 0
    ? dszProducts.map((p: any) => ({
        name: p.name, brand: (p.brand || '').toUpperCase(), price: parseFloat(p.price || 0),
        brandLogo: isRealImage(p.brandLogoUrl) ? p.brandLogoUrl : isRealImage(p.brandLogo) ? p.brandLogo : '',
        image: p.image || p.mainImageUrl || '', slug: p.slug || p.sku || p.code || p.id,
        raw: p, source: 'dsz', sku: p.sku || p.code || '', tags: ['Dispatches in 24h', 'Blind Courier Ready'],
      }))
    : STATIC_DSZ.map(p => ({ ...p, slug: '', raw: null, source: 'dsz', sku: '', brandLogo: '' }));

  const trendingDeals = [...spotlightItems, ...dropshipItems].slice(0, 6);

  // ── Marquee brands ──
  const marqueeItems = brandsWithImages.length > 0
    ? [...brandsWithImages, ...brandsWithImages].map((b, i) => ({ key: i, name: b.name, isNisbets: !b.name.toLowerCase().includes('artiss') && !b.name.toLowerCase().includes('devanti') && !b.name.toLowerCase().includes('giselle') && !b.name.toLowerCase().includes('keezi') && !b.name.toLowerCase().includes('everfit') }))
    : [
        { key: 0, name: 'Polar Refrigeration', isNisbets: true },
        { key: 1, name: 'Atosa Commercial', isNisbets: true },
        { key: 2, name: 'Artiss Furniture', isNisbets: false },
        { key: 3, name: 'Williams Refrigeration', isNisbets: true },
        { key: 4, name: 'Devanti Appliances', isNisbets: false },
        { key: 5, name: 'Thor Cooking', isNisbets: true },
        { key: 6, name: 'Vogue Stainless Ware', isNisbets: true },
        { key: 7, name: 'Giselle Bedding', isNisbets: false },
        { key: 8, name: 'Everfit Fitness', isNisbets: false },
        { key: 9, name: 'Keezi Kids', isNisbets: false },
        { key: 10, name: 'Polar Refrigeration', isNisbets: true },
        { key: 11, name: 'Artiss Furniture', isNisbets: false },
        { key: 12, name: 'Atosa Commercial', isNisbets: true },
      ];

  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState('');

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuoteLoading(true);
    setQuoteError('');
    try {
      const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-d1fbc049`;
      const res = await fetch(`${API_URL}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${publicAnonKey}` },
        body: JSON.stringify({
          type: 'bulk_quote',
          company: quoteData.company,
          abn: quoteData.abn,
          email: quoteData.email,
          postcode: quoteData.postcode,
          scope: quoteType,
          items: quoteData.items,
          createdAt: new Date().toISOString(),
          status: 'pending',
        }),
      });
      if (!res.ok) throw new Error('Submission failed');
      setQuoteSubmitted(true);
    } catch {
      setQuoteError('Failed to submit. Please call 1800 151 624 or email us directly.');
    } finally {
      setQuoteLoading(false);
    }
  };

  // Static image map for known Nisbets/catering categories
  const STATIC_CAT_IMAGES: Record<string, string> = {
    'furniture': '/categories_images/Furniture.png',
    'commercial kitchen machines': '/categories_images/commercialkitchen.png',
    'tableware': '/categories_images/tableware.png',
    'tableware & bar supplies': '/categories_images/tableware.png',
    'consumables': '/categories_images/consuambles.png',
    'clothing': '/categories_images/clothing.png',
    'clothing, aprons & footwear': '/categories_images/clothing.png',
    'kitchenware': '/categories_images/kitchenware.png',
    'kitchenware & storage': '/categories_images/kitchenware.png',
    'cleaning': '/categories_images/cleaning.png',
    'cleaning & hygiene': '/categories_images/cleaning.png',
    'refrigeration': '/categories_images/refrigirator.png',
    'refrigeration & ice machines': '/categories_images/refrigirator.png',
    'clearance': '/categories_images/clearncesale.png',
    'clearance and special offers': '/categories_images/clearncesale.png',
    'simco equipment': '/categories_images/simcom.png',
    'warewashing': '/categories_images/commercialkitchen.png',
  };

  // Top-level categories — KV imageUrl first, then static image, then icon placeholder
  const cmsCategories = useMemo(() => {
    const tree = data?.categoryTree || [];
    const nodes = tree.filter((c: any) => c.name && !c.path?.includes('/'));
    return nodes.slice(0, 12).map((c: any) => {
      const catName = (c.name || '').toLowerCase();
      const catCode = (c.code || c.slug || '').toLowerCase();
      const matchingProducts = products.filter((p: any) => {
        const pCat = (p.category || p.categoryName || p.categoryCode || '').toLowerCase();
        return pCat && (pCat === catName || pCat === catCode);
      });
      const derivedCount = matchingProducts.length || c.productCount || 0;
      // 1. KV store imageUrl (set by build-categories)
      if (c.imageUrl && isRealImage(c.imageUrl)) return { ...c, productCount: derivedCount };
      // 2. Static image for known catering categories
      const staticImg = STATIC_CAT_IMAGES[catName] || '';
      return { ...c, imageUrl: staticImg, productCount: derivedCount };
    });
  }, [data, products]);

  return (
    <div className="min-h-screen w-full bg-[#f8f9ff]" style={{ fontFamily: 'Inter, sans-serif' }}>

      {/* ═══ 1. HERO ═══ */}
      <section className="w-full bg-white py-8 md:py-12 border-b border-[#E2E8F0]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="relative overflow-hidden rounded-2xl bg-[#eff4ff] p-8 md:p-14 border border-[#dce9ff]">
            <div className="relative z-10 max-w-2xl space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white rounded-full shadow-sm border border-[#dce9ff]">
                <span className="w-2 h-2 rounded-full bg-[#059669]" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#0b1c30]">Direct Wholesale &amp; Commercial Equipment</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold leading-tight tracking-tight text-[#0b1c30]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', letterSpacing: '-0.02em' }}>
                Australia's Complete Wholesale &amp; Dropship Hub
              </h1>
              <p className="text-sm md:text-base leading-relaxed text-[#434655] max-w-xl">
                150,000+ SKUs across commercial kitchen, furniture, home living, bedding &amp; outdoor. Direct dispatch from Eastern Creek NSW &amp; Truganina VIC logistics hubs.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/categories" className="px-6 py-3 rounded-lg text-sm font-bold flex items-center gap-2 bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors shadow-sm">
                  Shop All Categories
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
                </Link>
                <Link href="/register/reseller" className="px-6 py-3 rounded-lg text-sm font-bold flex items-center gap-2 bg-white text-[#0b1c30] border border-[#E2E8F0] hover:bg-[#f8f9ff] transition-colors shadow-sm">
                  Become a Reseller
                </Link>
              </div>
            </div>
            {/* Right image accent */}
            <div className="absolute right-0 top-0 bottom-0 w-2/5 hidden lg:block pointer-events-none overflow-hidden rounded-r-2xl">
              <img
                src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80"
                alt="Commercial kitchen"
                className="w-full h-full object-cover"
                fetchPriority="high"
                loading="eager"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#eff4ff] via-[#eff4ff]/60 to-transparent" />
            </div>
          </div>

          {/* Trust strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 py-4 px-6 bg-white rounded-xl border border-[#E2E8F0] shadow-sm">
            {[
              { icon: 'local_shipping', title: 'Fast National Dispatch', sub: 'Sydney, Melbourne, Brisbane hubs', color: '#059669' },
              { icon: 'receipt_long', title: '100% ATO Tax Invoicing', sub: 'Instant GST tax credit documentation', color: '#2563EB' },
              { icon: 'verified_user', title: 'Commercial Warranties', sub: 'Full parts & on-site labor cover', color: '#059669' },
              { icon: 'domain', title: 'Verified AU Suppliers', sub: 'Nisbets AU, Dropshipzone & Tier-1s', color: '#2563EB' },
            ].map(t => (
              <div key={t.title} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: t.color + '15' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 20, color: t.color }}>{t.icon}</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0b1c30]">{t.title}</p>
                  <p className="text-[11px] text-[#737686]">{t.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 2. CATEGORIES GRID ═══ */}
      <section className="w-full bg-[#f8f9ff] py-10 md:py-14">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-3 border-b border-[#E2E8F0]">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#2563EB]">Comprehensive Wholesale Directory</span>
              <h2 className="text-2xl font-bold text-[#0b1c30] mt-0.5" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Shop Commercial &amp; Wholesale Categories</h2>
            </div>
            <Link href="/categories" className="text-sm font-semibold text-[#2563EB] hover:underline flex items-center gap-1 mt-2 md:mt-0">
              View All Categories
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_right</span>
            </Link>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 md:gap-4">
            {(cmsCategories.length > 0 ? cmsCategories : CLUSTERS).map((c: any, i: number) => {
              const name = c.name;
              const href = c.slug ? `/products/c/${c.slug}` : (c.href || '/products');
              const image = c.imageUrl || c.image || '';
              const skuCount = c.productCount || c.skus || 0;
              const icon = c.icon || ['restaurant', 'chair', 'kitchen', 'hotel', 'sanitizer', 'deck', 'devices', 'sports_soccer', 'child_care', 'pets', 'spa', 'tools'][i % 12];
              return (
                <Link key={i} href={href} className="group bg-white rounded-lg p-2.5 border border-[#E2E8F0] shadow-sm hover:shadow-md hover:border-[#2563EB]/30 transition-all flex flex-col">
                  <div className="w-full aspect-square rounded-md bg-[#f8f9ff] overflow-hidden relative mb-2">
                    {image ? (
                      <img src={image} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-[#2563EB]" style={{ fontSize: 32 }}>{icon}</span>
                      </div>
                    )}
                    {skuCount > 0 && (
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 bg-[#0b1c30]/80 text-white text-[9px] font-bold rounded">{skuCount}+ SKUs</span>
                    )}
                  </div>
                  <h3 className="text-[11px] font-bold text-[#0b1c30] group-hover:text-[#2563EB] transition-colors leading-snug line-clamp-2">{name}</h3>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ 3. BEST SELLERS ═══ */}
      {(trendingDeals.length > 0 || products.length === 0) && (
      <section className="w-full bg-white py-12 border-y border-[#E2E8F0]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-3 border-b border-[#E2E8F0]">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#059669]">Fast Moving Trade Lines</span>
              <h2 className="text-2xl font-bold text-[#0b1c30] mt-0.5" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Commercial Best Sellers &amp; Core Inventory</h2>
            </div>
            <Link href="/products" className="text-sm font-semibold text-[#2563EB] hover:underline flex items-center gap-1 mt-2 md:mt-0">
              View All Products <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_right</span>
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1,2,3,4].map(i => (
                <div key={i} className="bg-white rounded-xl p-4 border border-[#E2E8F0] animate-pulse flex flex-col gap-3">
                  <div className="w-full aspect-square rounded-lg bg-[#f1f5f9]" />
                  <div className="h-3 bg-[#f1f5f9] rounded w-3/4" />
                  <div className="h-3 bg-[#f1f5f9] rounded w-1/2" />
                  <div className="h-10 bg-[#f1f5f9] rounded mt-2" />
                </div>
              ))}
            </div>
          ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {trendingDeals.slice(0, 4).map((item: any, i: number) => (
              <div key={i} className="bg-white rounded-xl p-4 border border-[#E2E8F0] shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="w-full aspect-square rounded-lg bg-[#f8f9ff] overflow-hidden relative mb-4 p-4 flex items-center justify-center">
                    <img src={item.image} alt={item.name} className="w-full h-full object-contain"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = GRAY_PLACEHOLDER; }} />
                    {item.brandLogo ? (
                      <div className="absolute top-2 left-2 bg-white rounded px-1.5 py-1 shadow-sm border border-[#E2E8F0]">
                        <img src={item.brandLogo} alt={item.brand} className="h-5 w-auto max-w-[64px] object-contain"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).parentElement!.style.display = 'none'; }} />
                      </div>
                    ) : null}
                    {item.source === 'nisbets' && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 bg-[#007d57] text-white text-[10px] font-bold rounded">AU Warranty</span>
                    )}
                    {item.source === 'dsz' && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 bg-[#565e74] text-white text-[10px] font-bold rounded">Dropship Ready</span>
                    )}
                  </div>
                  <div className="space-y-1">
                    {item.sku && <span className="text-[10px] text-[#737686] font-mono">SKU: {item.sku}</span>}
                    <h3 className="text-sm font-semibold text-[#0b1c30] line-clamp-2 leading-snug" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{item.name}</h3>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2 text-[#059669] text-[11px] font-semibold">
                    <span className="material-symbols-outlined" style={{ fontSize: 15 }}>check_circle</span>
                    <span>In Stock — Dispatches in 24h</span>
                  </div>
                </div>
                <div className="pt-4 mt-4 border-t border-[#E2E8F0]">
                  <div className="mb-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-bold text-[#2563EB]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>${item.price.toFixed(2)}</span>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">ex GST</span>
                    </div>
                    <p className="text-[11px] text-[#737686]">${(item.price * 1.1).toFixed(2)} inc. GST</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center border border-[#E2E8F0] rounded-lg overflow-hidden h-10">
                      <button onClick={() => setCardQtys(q => ({ ...q, [i]: Math.max(1, (q[i] || 1) - 1) }))}
                        className="w-9 h-full flex items-center justify-center text-[#434655] hover:bg-[#f1f5f9] transition-colors font-bold text-base">−</button>
                      <span className="w-8 text-center text-sm font-semibold text-[#0b1c30]">{cardQtys[i] || 1}</span>
                      <button onClick={() => setCardQtys(q => ({ ...q, [i]: (q[i] || 1) + 1 }))}
                        className="w-9 h-full flex items-center justify-center text-[#434655] hover:bg-[#f1f5f9] transition-colors font-bold text-base">+</button>
                    </div>
                    <button
                      onClick={() => { if (item.raw) addToCart(item.raw, cardQtys[i] || 1); }}
                      disabled={!item.raw}
                      className="flex-1 h-10 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-40 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5">
                      <span className="material-symbols-outlined" style={{ fontSize: 17 }}>add_shopping_cart</span>
                      Add to Cart
                    </button>
                  </div>
                  <Link href={`/products/${item.slug || ''}`} className="mt-2 text-[11px] text-[#2563EB] hover:underline flex items-center gap-0.5">
                    <span className="material-symbols-outlined" style={{ fontSize: 13 }}>open_in_new</span>View details
                  </Link>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      </section>
      )}

      {/* ═══ 4. B2B CARDS ═══ */}
      <section className="w-full bg-[#eff4ff] py-10 md:py-14">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Commercial Fitouts */}
            <div className="bg-white rounded-xl p-6 md:p-8 border border-[#E2E8F0] shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#2563EB]/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#2563EB]" style={{ fontSize: 28 }}>architecture</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#2563EB]">Enterprise Procurement</span>
                  <h3 className="text-lg font-bold text-[#0b1c30] mt-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Commercial Fitouts &amp; Volume Quotes</h3>
                </div>
                <p className="text-sm text-[#434655] leading-relaxed">
                  Planning a full venue fitout, restaurant upgrade, mining camp kitchen, or university catering hall? Speak directly with our commercial estimating team for tiered volume discounts and coordinated logistics staging.
                </p>
              </div>
              <div className="pt-6">
                <Link href="/contact" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0b1c30] hover:bg-[#213145] text-white text-sm font-semibold rounded-lg transition-colors">
                  Request a Trade Tender Quote
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>assignment</span>
                </Link>
              </div>
            </div>
            {/* Reseller Card */}
            <div className="bg-white rounded-xl p-6 md:p-8 border border-[#E2E8F0] shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#059669]/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#059669]" style={{ fontSize: 28 }}>sync_alt</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#059669]">Dropship Reseller Network</span>
                  <h3 className="text-lg font-bold text-[#0b1c30] mt-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Reseller &amp; Wholesale Accounts</h3>
                </div>
                <p className="text-sm text-[#434655] leading-relaxed">
                  Access wholesale pricing margins, blind drop shipping with your brand packing slips, and daily real-time CSV/API inventory sync feeds across over 150,000 SKUs with zero upfront stock holding.
                </p>
              </div>
              <div className="pt-6">
                <Link href="/register/reseller" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg transition-colors">
                  Apply for Reseller Account
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>verified</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 5. WHY COST PLUS 100 ═══ */}
      <section className="w-full bg-white py-12 md:py-16">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#2563EB]">Operational Excellence</span>
            <h2 className="text-2xl font-bold text-[#0b1c30] mt-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Why Australian Businesses Procure with Us</h2>
            <p className="text-sm text-[#434655] mt-2">Engineered for institutional speed, ATO tax compliance, and seamless multi-supplier purchasing.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: 'shopping_basket', title: 'Multi-Supplier Unified Checkout', desc: 'Consolidate high-end commercial catering machines and dropship consumer lines into a single purchase order and invoice.' },
              { icon: 'hub', title: 'Direct Dual-Hub Dispatch', desc: 'Rapid dispatches handled directly from 45,000sqm logistics fulfilment centres in Eastern Creek NSW and Truganina VIC.' },
              { icon: 'description', title: 'Single Official ATO Tax Invoice', desc: 'Eliminate cross-supplier reconciliation headaches. Receive one consolidated Australian tax invoice compliant for instant GST credits.' },
              { icon: 'lock', title: 'Secure Sovereign Gateways', desc: 'Bank EFT, Square, Stripe and Australian corporate cards supported with 0% surcharge and automated payment confirmation.' },
            ].map(p => (
              <div key={p.title} className="p-6 rounded-xl bg-[#eff4ff] border border-[#dce9ff] space-y-3">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm">
                  <span className="material-symbols-outlined text-[#2563EB]" style={{ fontSize: 24 }}>{p.icon}</span>
                </div>
                <h4 className="text-sm font-bold text-[#0b1c30]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{p.title}</h4>
                <p className="text-xs text-[#434655] leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 6. BRANDS STRIP (kept at bottom) ═══ */}
      {brandsWithImages.length > 0 && (
        <section className="bg-[#F8FAFC] border-t border-[#E2E8F0] py-10">
          <div className="max-w-7xl mx-auto px-4 lg:px-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#0b1c30]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Stocked Brands &amp; Suppliers
                </h2>
                <p className="text-sm text-[#565e74] mt-0.5">Trade-verified brands shipped direct</p>
              </div>
              <Link href="/products" className="text-sm text-[#2563EB] font-semibold hover:underline flex items-center gap-1">
                All Brands
                <span className="material-symbols-outlined" style={{ fontSize: 15 }}>arrow_forward</span>
              </Link>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10 gap-3">
              {brandsWithImages.map((b) => {
                const isLogo = !!b.logo;
                const imgSrc = b.logo || b.productImage;
                return (
                  <Link key={b.name} href={`/products?search=${encodeURIComponent(b.name)}`} className="flex flex-col items-center gap-2 group">
                    <div className="w-full aspect-square rounded-xl bg-white border border-[#E2E8F0] overflow-hidden group-hover:border-[#2563EB] group-hover:shadow-md transition-all flex items-center justify-center">
                      <img
                        src={imgSrc}
                        alt={b.name}
                        className={`w-full h-full ${isLogo ? 'object-contain p-3' : 'object-cover'}`}
                        onError={(e) => {
                          const el = e.currentTarget as HTMLImageElement;
                          if (isLogo && b.productImage) {
                            el.src = b.productImage;
                            el.className = 'w-full h-full object-cover';
                          } else {
                            el.style.display = 'none';
                          }
                        }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-[#0b1c30] group-hover:text-[#2563EB] text-center leading-tight truncate w-full text-center transition-colors">{b.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
