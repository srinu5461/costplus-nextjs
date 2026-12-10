'use client'
import Link from 'next/link'
import { useState, useMemo } from 'react';
;
import { useCMS } from '@/context/CMSContext';
import type { CategoryNode } from '@/context/CMSContext';
import { buildCategoryTree } from '@/utils/categoryTree';
import { categoryToSlug } from '@/utils/slugify';
import { useProducts } from '@/hooks/useProducts';
import { SEOHead, generateBreadcrumbSchema } from '@/components/SEOHead';
import { Search } from 'lucide-react';

const JUMP_CHIPS = [
  'Commercial Refrigeration',
  'Cooking & Ovens',
  'Warewashing',
  'Knives & Cutlery',
  'Venue & Fitout',
  'Smallwares',
  'Uniforms',
  'Cleaning',
];

const STATIC_DEPTS = [
  { name: 'Commercial Refrigeration & Ice', skuCount: '14,280', brands: 'Polar, Skope, Atosa', badge: 'Trade Direct', badgeClass: 'bg-[#ECFDF5] text-[#059669] border-emerald-200', icon: 'ac_unit', subcats: ['Upright Display Chillers','Stainless Storage Freezers','Undercounter Bar Fridges','Commercial Ice Machines','Blast Chillers & Shock Freezers','Salad & Pizza Prep Counters'], footer: 'Sydney • Melbourne Direct Stock' },
  { name: 'Commercial Cooking & Ovens', skuCount: '19,850', brands: 'Thor, Buffalo, Blue Seal, Atosa', badge: 'Heavy Duty', badgeClass: 'bg-[#FFFBEB] text-[#D97706] border-amber-200', icon: 'outdoor_grill', subcats: ['Combi Steam Ovens','Gas Convection Ovens','Commercial Fryers','Gas Ranges & Cooktops','Salamander Grills','Pasta Cookers & Bain Marie'], footer: 'Trade Direct Fulfilment' },
  { name: 'Warewashing & Dishwashers', skuCount: '8,420', brands: 'Nisbets, Classeq, Meiko', badge: 'Trade Direct', badgeClass: 'bg-[#ECFDF5] text-[#059669] border-emerald-200', icon: 'dishwasher', subcats: ['Passthrough Dishwashers','Undercounter Glasswashers','Conveyor Rack Washers','Utensil Wash Sinks','Chemical Dosing Systems','Drain & Waste Solutions'], footer: 'Campbelltown NSW Stock' },
  { name: 'Knives, Cutlery & Smallwares', skuCount: '11,600', brands: 'Victorinox, Wusthof, Nisbets', badge: 'Trade Direct', badgeClass: 'bg-[#ECFDF5] text-[#059669] border-emerald-200', icon: 'restaurant', subcats: ["Chef's Knives","Bread & Carving Knives","Paring & Peeling","Knife Sharpening","Butchery & Cleaver","Kitchen Scissors & Shears"], footer: 'Next Day Metro Dispatch' },
  { name: 'Venue & Hospitality Fitout', skuCount: '9,340', brands: 'Nisbets, DSZ, Simco', badge: 'Fitout Spec', badgeClass: 'bg-[#EFF4FF] text-[#2563EB] border-blue-200', icon: 'table_restaurant', subcats: ['Commercial Shelving & Racking','Stainless Steel Benches','Hand Wash Stations','Pass-Through Servery','Bar & Counter Equipment','Outdoor Hospitality Furniture'], footer: 'Commercial Grade Only' },
  { name: 'Uniforms & Workwear', skuCount: '7,890', brands: 'ChefWorks, Bragard, Nisbets', badge: 'B2B Wholesale', badgeClass: 'bg-[#FFFBEB] text-[#D97706] border-amber-200', icon: 'checkroom', subcats: ["Chef's Jackets & Coats","Kitchen Trousers & Shorts","Waterproof Aprons","Slip-Resistant Footwear","Caps & Hair Restraints","Hi-Vis Safety Vests"], footer: 'Embroidery Available' },
  { name: 'Cleaning & Hygiene', skuCount: '12,100', brands: 'Nisbets, 3M, Rubbermaid', badge: 'Trade Direct', badgeClass: 'bg-[#ECFDF5] text-[#059669] border-emerald-200', icon: 'mop', subcats: ['Janitorial & Mop Systems','Commercial Bin & Waste','Cleaning Chemicals','Washroom Dispensers','Floor Scrubbers & Sweepers','PPE & Safety Supplies'], footer: 'Next Day Dispatch' },
  { name: 'Tableware & Bar Supplies', skuCount: '16,500', brands: 'Steelite, RAK, Libbey', badge: 'Trade Direct', badgeClass: 'bg-[#ECFDF5] text-[#059669] border-emerald-200', icon: 'wine_bar', subcats: ['Dinner Plates & Crockery','Glassware & Stemware','Serving Platters & Boards','Bar Tools & Accessories','Table Linen & Napkins','Condiment & Display Stands'], footer: 'Sydney Stock Available' },
];

export function Categories() {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: cdnProducts = [] } = useProducts();

  let cmsData: any = {};
  try {
    const cms = useCMS();
    cmsData = cms.data;
  } catch {
    cmsData = { categoryTree: [] };
  }

  const categoryTree: CategoryNode[] = useMemo(
    () => buildCategoryTree(cmsData.categoryTree || []),
    [cmsData.categoryTree]
  );

  const categoryIdToPath = useMemo(() => {
    const map = new Map<string, string>();
    const walk = (nodes: CategoryNode[]) => {
      nodes.forEach(n => {
        if (n.code) map.set(n.code.trim(), n.fullPath);
        if (n.id) map.set(n.id.trim(), n.fullPath);
        if (n.name) map.set(n.name.trim().toLowerCase(), n.fullPath);
        if (n.fullPath) map.set(n.fullPath.trim().toLowerCase(), n.fullPath);
        if (n.children?.length) walk(n.children);
      });
    };
    walk(categoryTree);
    return map;
  }, [categoryTree]);

  const categoryProductCounts = useMemo(() => {
    const counts = new Map<string, number>();
    cdnProducts.forEach((p: any) => {
      const ids = [p.categoryLevel1Id, p.categoryLevel2Id, p.categoryLevel3Id, p.categoryId]
        .filter(Boolean) as string[];
      const matched = new Set<string>();
      ids.forEach(id => {
        const fp = categoryIdToPath.get(id.trim());
        if (fp) {
          const parts = fp.split(' > ');
          parts.forEach((_, i) => matched.add(parts.slice(0, i + 1).join(' > ')));
        }
      });
      matched.forEach(path => counts.set(path, (counts.get(path) || 0) + 1));
    });
    return counts;
  }, [cdnProducts, categoryIdToPath]);

  const getCategoryCount = (node: CategoryNode): number => {
    const direct = categoryProductCounts.get(node.fullPath) || categoryProductCounts.get(node.name) || 0;
    if (direct > 0) return direct;
    if (node.children?.length) return node.children.reduce((s, c) => s + getCategoryCount(c), 0);
    return node.productCount || 0;
  };

  // Build display dept list from CMS or static fallback
  // Build category name → first product image map for fallback
  const catProductImageMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of cdnProducts as any[]) {
      const img = (p as any).image || (p as any).mainImageUrl || '';
      if (!img) continue;
      const cats = [
        (p as any).categoryName, (p as any).category,
        (p as any).categoryLevel1Name, (p as any).categoryLevel1,
      ].filter(Boolean).map((s: string) => s.split(' > ')[0].trim().toLowerCase());
      for (const c of cats) { if (c && !map.has(c)) map.set(c, img); }
    }
    return map;
  }, [cdnProducts]);

  // For each top-level category name, count how many products are DSZ vs other source
  const categorySourceMap = useMemo(() => {
    const map = new Map<string, { dsz: number; other: number }>();
    cdnProducts.forEach((p: any) => {
      const topName = (p.categoryLevel1Name || p.categoryLevel1 || p.category || '').split(' > ')[0].trim().toLowerCase();
      if (!topName) return;
      const entry = map.get(topName) || { dsz: 0, other: 0 };
      if ((p.importSource || '').toLowerCase() === 'dropshipzone') entry.dsz++;
      else entry.other++;
      map.set(topName, entry);
    });
    return map;
  }, [cdnProducts]);

  const displayDepts = useMemo(() => {
    if (categoryTree.length > 0) {
      // Build dept list; rename DSZ-dominant categories to "Dropship [Name]"
      // so duplicates (same name from Nisbets + DSZ) stay as separate cards with distinct names
      const raw = categoryTree.map((node) => {
        const src = categorySourceMap.get(node.name.toLowerCase()) || { dsz: 0, other: 0 };
        const isDsz = src.dsz > 0 && src.dsz >= src.other;
        const displayName = isDsz ? `Dropship ${node.name}` : node.name;
        return {
          id: `dept-${categoryToSlug(displayName)}`,
          name: displayName,
          slug: categoryToSlug(node.name), // keep original slug for product links
          skuCount: getCategoryCount(node),
          imageUrl: (node as any).imageUrl || catProductImageMap.get(node.name.toLowerCase()) || '',
          subcats: (node.children || []).map(c => ({ name: c.name, count: getCategoryCount(c), slug: categoryToSlug(c.name) })),
          isDsz,
        };
      });

      // Merge by normalised name (lowercase, strip punctuation)
      const merged = new Map<string, typeof raw[0] & { skuCount: number; subcats: { name: string; count: number; slug: string }[] }>();
      raw.forEach(dept => {
        const key = dept.name.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (merged.has(key)) {
          const existing = merged.get(key)!;
          existing.skuCount += dept.skuCount;
          // Add subcats that don't already exist (by normalised name)
          const existingSubKeys = new Set(existing.subcats.map(s => s.name.toLowerCase().replace(/[^a-z0-9]/g, '')));
          dept.subcats.forEach(s => {
            const sk = s.name.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (existingSubKeys.has(sk)) {
              // Same subcat — sum counts
              const ex = existing.subcats.find(e => e.name.toLowerCase().replace(/[^a-z0-9]/g, '') === sk);
              if (ex) ex.count += s.count;
            } else {
              existing.subcats.push(s);
              existingSubKeys.add(sk);
            }
          });
          if (!existing.imageUrl && dept.imageUrl) existing.imageUrl = dept.imageUrl;
        } else {
          merged.set(key, { ...dept });
        }
      });

      return Array.from(merged.values()).map((dept, idx) => ({
        ...dept,
        num: String(idx + 1).padStart(2, '0'),
        brands: '',
        badge: (dept as any).isDsz ? 'Dropship' : 'Trade Direct',
        badgeClass: (dept as any).isDsz
          ? 'bg-[#f3f0ff] text-[#7c3aed] border-violet-200'
          : 'bg-[#ECFDF5] text-[#059669] border-emerald-200',
        icon: 'category',
        skuCount: dept.skuCount.toLocaleString(),
        subcats: dept.subcats
          .sort((a, b) => b.count - a.count) // most-stocked subcats first
          .slice(0, 8)
          .map(s => ({ ...s, count: s.count > 0 ? s.count.toLocaleString() : '' })),
        footer: 'Sydney • Melbourne Direct Stock',
      }));
    }
    return STATIC_DEPTS.map((d, idx) => ({
      id: `dept-${categoryToSlug(d.name)}`,
      num: String(idx + 1).padStart(2, '0'),
      name: d.name,
      slug: categoryToSlug(d.name),
      skuCount: d.skuCount,
      brands: d.brands,
      badge: d.badge,
      badgeClass: d.badgeClass,
      icon: d.icon,
      imageUrl: '',
      subcats: d.subcats.map(s => ({ name: s, count: '', slug: categoryToSlug(s) })),
      footer: d.footer,
    }));
  }, [categoryTree, categoryProductCounts, catProductImageMap]);

  // Common synonyms so searches like "fridges" find "Refrigeration"
  const SYNONYMS: Record<string, string[]> = {
    fridge: ['refriger', 'chiller', 'freezer', 'cold'],
    fridges: ['refriger', 'chiller', 'freezer', 'cold'],
    freezer: ['refriger', 'freezer', 'blast'],
    oven: ['cooking', 'oven', 'convection', 'combi'],
    dishwasher: ['warewash', 'dishwash', 'glasswash'],
    knife: ['knife', 'knives', 'cutlery', 'smallware'],
    knives: ['knife', 'knives', 'cutlery'],
    uniform: ['uniform', 'workwear', 'chef'],
    cleaning: ['clean', 'hygiene', 'mop', 'sanitise'],
    table: ['tableware', 'crockery', 'glassware', 'plate'],
    plates: ['tableware', 'crockery', 'plate'],
    bar: ['bar', 'glassware', 'beverage'],
    furniture: ['venue', 'fitout', 'table', 'chair', 'outdoor'],
  };

  const filteredDepts = useMemo(() => {
    if (!searchQuery.trim()) return displayDepts;
    const q = searchQuery.toLowerCase().trim();
    const terms = [q, ...(SYNONYMS[q] || [])];
    return displayDepts.filter(d => {
      const haystack = [d.name, ...d.subcats.map(s => s.name), d.brands || ''].join(' ').toLowerCase();
      return terms.some(t => haystack.includes(t));
    });
  }, [displayDepts, searchQuery]);

  const scrollToDept = (name: string) => {
    // First try to find a dept whose name starts with or contains the chip text
    const match = filteredDepts.find(d =>
      d.name.toLowerCase().includes(name.toLowerCase())
    );
    if (match) {
      const el = document.getElementById(match.id);
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    }
    // Fall back: set as search filter so user sees results
    setSearchQuery(name);
  };

  const breadcrumbs = [{ name: 'Home', path: '/' }, { name: 'All Departments', path: '/categories' }];

  return (
    <div className="min-h-screen w-full" style={{ fontFamily: 'Inter, sans-serif' }}>
      <SEOHead
        title="All Categories — Cost Plus 100 Wholesale Hub"
        description="Browse 150,000+ trade-sourced SKUs across all departments. Commercial kitchen, refrigeration, hospitality fitout, and venue supply."
        keywords="wholesale categories, commercial kitchen, refrigeration, hospitality, australia"
        canonical="https://costplus100.com.au/categories"
        schema={generateBreadcrumbSchema(breadcrumbs.map(c => ({ name: c.name, url: c.path })))}
      />

      {/* ── HERO ── */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex-1">
              {/* Breadcrumb */}
              <nav className="flex items-center gap-1 text-xs text-[#565e74] mb-4">
                <Link href="/" className="hover:text-[#2563EB] transition-colors">Home</Link>
                <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                <span className="text-[#0b1c30] font-medium">All Departments</span>
              </nav>
              {/* Pill */}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF4FF] border border-[#DBEAFE] text-[#2563EB] text-xs font-semibold mb-3">
                <span className="material-symbols-outlined text-[14px]">storefront</span>
                Commercial &amp; Wholesale Directory
              </span>
              <h1 className="text-[28px] font-black text-[#0b1c30] leading-tight mb-2" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Explore All Categories
              </h1>
              <p className="text-sm text-[#565e74] max-w-2xl mb-5">
                150,000+ trade-sourced SKUs across commercial kitchen, refrigeration, hospitality fitout, and venue supply. Direct from Nisbets AU, Dropship Zone, and national 3PL fulfilment.
              </p>
              {/* Search */}
              <div className="flex max-w-lg h-11 border border-[#E2E8F0] rounded-lg overflow-hidden bg-white shadow-sm">
                <div className="flex items-center px-3 text-[#565e74]">
                  <Search className="size-4" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search departments, categories or brands..."
                  className="flex-1 text-sm text-[#0b1c30] outline-none pr-3 bg-transparent"
                />
              </div>
              {/* Jump chips */}
              <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1">
                {JUMP_CHIPS.map(chip => (
                  <button
                    key={chip}
                    onClick={() => scrollToDept(chip)}
                    className="flex-shrink-0 px-3 py-1.5 rounded-full border border-[#E2E8F0] bg-white text-xs font-medium text-[#565e74] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
            {/* Stat badge */}
            <div className="lg:flex-shrink-0 flex flex-col items-center justify-center bg-[#2563EB] text-white rounded-xl px-6 py-5 shadow-md min-w-[160px]">
              <span className="text-[28px] font-black" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>150k+</span>
              <span className="text-xs font-semibold text-blue-100 text-center leading-snug mt-1">Trade SKUs<br />Active</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── KPI TICKER ── */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-[#E2E8F0]">
            {[
              { label: 'Commercial B2B', value: '62,400+', sub: 'SKUs Available' },
              { label: 'Dropship Lines', value: '88,000+', sub: 'SKUs Available' },
              { label: 'Trade Margin Guarantee', value: 'Landed Cost', sub: 'Transparency' },
              { label: 'Direct 3PL Dispatch', value: '24–48h', sub: 'Metro Australia' },
            ].map(kpi => (
              <div key={kpi.label} className="px-4 py-3 text-center">
                <div className="text-[15px] font-black text-[#2563EB]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{kpi.value}</div>
                <div className="text-[11px] font-semibold text-[#0b1c30] leading-tight">{kpi.label}</div>
                <div className="text-[10px] text-[#565e74]">{kpi.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
        {/* Section header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-[18px] font-bold text-[#0b1c30]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              All Departments
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EFF4FF] border border-[#DBEAFE] text-[#2563EB] text-xs font-semibold">
              {filteredDepts.length} Dept{filteredDepts.length !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#565e74]">
            <span className="material-symbols-outlined text-[15px]">verified</span>
            <span>Trade Verified</span>
          </div>
        </div>

        {filteredDepts.length === 0 ? (
          <div className="text-center py-16">
            <span className="material-symbols-outlined text-5xl text-[#565e74] mb-4 block">category</span>
            <p className="text-[#0b1c30] font-semibold">No departments found for "{searchQuery}"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredDepts.map((dept, idx) => (
              <article
                key={dept.id}
                id={dept.id}
                className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between hover:border-blue-300 hover:shadow-md transition-all"
              >
                {/* Card header */}
                <div>
                  <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4 mb-4">
                    <div className="flex items-center gap-4">
                      {/* Category image or icon fallback */}
                      <div className="w-16 h-16 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex-shrink-0 overflow-hidden flex items-center justify-center">
                        {dept.imageUrl ? (
                          <img
                            src={dept.imageUrl}
                            alt={dept.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                              const parent = (e.currentTarget as HTMLImageElement).parentElement;
                              if (parent) parent.innerHTML = `<span class="material-symbols-outlined text-[#2563EB] text-[28px]">${dept.icon}</span>`;
                            }}
                          />
                        ) : (
                          <span className="material-symbols-outlined text-[#2563EB] text-[28px]">{dept.icon}</span>
                        )}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-[#2563EB] uppercase tracking-widest block">
                          Department {dept.num}
                        </span>
                        <h2 className="font-bold text-[#0b1c30] text-[15px] leading-snug" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                          {dept.name}
                        </h2>
                        <span className="text-xs text-[#565e74]">
                          {dept.skuCount} SKUs{dept.brands ? ` • ${dept.brands}` : ''}
                        </span>
                      </div>
                    </div>
                    <span className={`flex-shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${dept.badgeClass}`}>
                      {dept.badge}
                    </span>
                  </div>

                  {/* Subcategory list */}
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 mb-4">
                    {dept.subcats.map(sub => (
                      <li key={sub.slug}>
                        <Link
                          href={`/products/c/${sub.slug}`}
                          className="group flex items-center justify-between py-1 px-2 rounded hover:bg-blue-50/60 transition-colors"
                        >
                          <span className="flex items-center gap-1.5 text-[13px] font-medium text-[#0b1c30] group-hover:text-[#2563EB] transition-colors">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] flex-shrink-0" />
                            {sub.name}
                          </span>
                          {sub.count && (
                            <span className="text-[11px] text-[#565e74] bg-[#F8FAFC] border border-[#E2E8F0]/60 px-1.5 py-0.5 rounded ml-2 flex-shrink-0">
                              {sub.count}
                            </span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card footer */}
                <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
                  <span className="text-[11px] text-[#565e74]">{dept.footer}</span>
                  <Link
                    href={`/products/c/${dept.slug}`}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2563EB] hover:text-blue-700 transition-colors"
                  >
                    View All {dept.name.split(' ')[0]} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
