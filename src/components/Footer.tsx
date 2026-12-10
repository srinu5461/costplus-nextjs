'use client'
import Link from 'next/link'
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useCMS } from '@/context/CMSContext';
import { QuoteModal } from './QuoteModal';
import { categoryToSlug } from '@/utils/slugify';
import { buildCategoryTree } from '@/utils/categoryTree';
import {
  Youtube,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Headphones,
  Truck,
  Award,
  ChevronRight,
  Lock,
  FileText
} from 'lucide-react';
import { SquareLogoWhite } from './SquareLogo';

// COPE Sensitive Freight Logo
function COPELogo({ className = "h-8" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 600 203" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <path d="M0 50 L30 0 L380 0 L414 50 L380 100 L30 100 Z" fill="#D72027" />
      <rect x="105" y="10" width="3" height="80" fill="white" />
      <rect x="175" y="10" width="3" height="80" fill="white" />
      <rect x="245" y="10" width="3" height="80" fill="white" />
      <text x="67" y="68" fontSize="54" fontWeight="900" fill="white" fontFamily="Arial, Helvetica, sans-serif" textAnchor="middle">C</text>
      <text x="140" y="68" fontSize="54" fontWeight="900" fill="white" fontFamily="Arial, Helvetica, sans-serif" textAnchor="middle">O</text>
      <text x="210" y="68" fontSize="54" fontWeight="900" fill="white" fontFamily="Arial, Helvetica, sans-serif" textAnchor="middle">P</text>
      <text x="280" y="68" fontSize="54" fontWeight="900" fill="white" fontFamily="Arial, Helvetica, sans-serif" textAnchor="middle">E</text>
      <text x="300" y="150" fontSize="40" fontWeight="900" fill="#1A1A1A" fontFamily="Arial, Helvetica, sans-serif" textAnchor="middle" letterSpacing="2">SENSITIVE FREIGHT</text>
    </svg>
  );
}

// StarTrack Logo
function StarTrackLogo({ className = "h-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 420 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <circle cx="60" cy="60" r="45" fill="#D72027" />
      <path d="M60 15 A45 45 0 0 1 60 105 L60 60 Z" fill="white" />
      <text x="120" y="62" fontSize="38" fontWeight="900" fill="#003F7F" fontFamily="Arial, Helvetica, sans-serif" letterSpacing="1">STAR</text>
      <text x="220" y="62" fontSize="38" fontWeight="900" fill="#00AEEF" fontFamily="Arial, Helvetica, sans-serif" letterSpacing="1">TRACK</text>
    </svg>
  );
}

// Brand Logo Component using darklogo.png
function BrandLogo() {
  return (
    <Link href="/" className="inline-block">
      <img
        src="/logos/darklogo.png"
        alt="Costplus100 Logo"
        className="h-11 sm:h-13 w-auto object-contain"
      />
    </Link>
  );
}

// Payment Badges
function VisaLogo() {
  return (
    <div className="bg-white px-2.5 py-1 rounded-md flex items-center justify-center shadow-xs h-7">
      <span className="font-black text-xs text-[#1A1F71] italic tracking-tight">VISA</span>
    </div>
  );
}

function MastercardLogo() {
  return (
    <div className="bg-white px-2.5 py-1 rounded-md flex items-center justify-center shadow-xs h-7 gap-0.5">
      <div className="size-3.5 rounded-full bg-[#EB001B]" />
      <div className="size-3.5 rounded-full bg-[#F79E1B] -ml-2 opacity-90" />
    </div>
  );
}

function AmexLogo() {
  return (
    <div className="bg-[#006FCF] px-2 py-1 rounded-md flex items-center justify-center shadow-xs h-7">
      <span className="font-black text-[10px] text-white tracking-tighter">AMEX</span>
    </div>
  );
}

function ApplePayLogo() {
  return (
    <div className="bg-white px-2.5 py-1 rounded-md flex items-center justify-center shadow-xs h-7">
      <span className="font-bold text-xs text-black tracking-tight flex items-center gap-0.5">
        <span className="text-sm leading-none"></span>Pay
      </span>
    </div>
  );
}

function GooglePayLogo() {
  return (
    <div className="bg-white px-2.5 py-1 rounded-md flex items-center justify-center shadow-xs h-7">
      <span className="font-bold text-xs tracking-tight flex items-center">
        <span className="text-[#4285F4]">G</span>
        <span className="text-[#5F6368] ml-0.5">Pay</span>
      </span>
    </div>
  );
}

function PaypalLogo() {
  return (
    <div className="bg-white px-2.5 py-1 rounded-md flex items-center justify-center shadow-xs h-7">
      <span className="font-black text-xs text-[#003087] italic tracking-tighter">
        Pay<span className="text-[#0079C1]">Pal</span>
      </span>
    </div>
  );
}

export function Footer() {
  let data;
  try {
    const cms = useCMS();
    data = cms.data;
  } catch (e) {
    data = {
      footer: {
        about: 'Your trusted partner for professional catering equipment. We provide commercial-grade products from leading brands.',
        email: 'info@costplus100.com.au',
        phone: '1800 151 624',
        address: '5/14 Latham Street, Botany NSW 2019, Australia',
        socialMedia: {},
      },
    };
  }

  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const pathname = usePathname();
  const isHomePage = pathname === '/';
const { footer } = data;
const builtCategoryTree = buildCategoryTree(data.categoryTree || []);
const FOOTER_CATEGORY_NAMES = [
  'refrigeration',
  'simco equipment',
  'commercial kitchen machines',
  'kitchenware',
];
const topCategories = FOOTER_CATEGORY_NAMES
  .map(name => builtCategoryTree.find((c: any) => c.name?.toLowerCase().includes(name)))
  .filter(Boolean)
  .slice(0, 5);
    return (
    <footer className="w-full bg-[#213145] text-[#eaf1ff] font-sans pb-20 min-[600px]:pb-0">

      {/* ── MAIN FOOTER GRID ── */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-white/10">

          {/* Col 1: About */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center">
                <span className="material-symbols-outlined text-white" style={{ fontSize: 18 }}>storefront</span>
              </div>
              <span className="text-base font-bold text-white tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Cost Plus 100</span>
            </div>
            <p className="text-xs text-[#eaf1ff]/75 leading-relaxed">
              Australia's premier multi-supplier marketplace connecting 150,000+ wholesale and consumer products directly to trade, business, and enterprise buyers.
            </p>
            <div className="pt-1 text-[11px] space-y-1 text-[#eaf1ff]/60">
              <p>• ABN Registered (84 629 184 902)</p>
              <p>• ATO Compliant Tax Invoicing</p>
              <p>• Commercial Quality Assured</p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <a href={footer.socialMedia?.facebook || '#'} target="_blank" rel="noopener noreferrer" aria-label="Facebook"
                className="size-8 rounded-full bg-white/10 hover:bg-[#2563EB] flex items-center justify-center transition-colors">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
              </a>
              <a href={footer.socialMedia?.instagram || '#'} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                className="size-8 rounded-full bg-white/10 hover:bg-[#2563EB] flex items-center justify-center transition-colors">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              </a>
              <a href={footer.socialMedia?.linkedin || '#'} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"
                className="size-8 rounded-full bg-white/10 hover:bg-[#2563EB] flex items-center justify-center transition-colors">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
            </div>
          </div>

          {/* Col 2: Reseller & Supplier Hub */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Reseller &amp; Supplier Hub</h4>
            <div className="w-5 h-0.5 bg-[#2563EB]" />
            <ul className="space-y-2 text-xs text-[#eaf1ff]/75">
              <li><Link href="/register/reseller" className="hover:text-[#68dba9] transition-colors">Become a Reseller (Apply for Wholesale Pricing)</Link></li>
              <li><Link href="/register/supplier" className="hover:text-[#68dba9] transition-colors">Become a Supplier (Sell on Cost Plus 100)</Link></li>
              <li><Link href="/reseller/dashboard" className="hover:text-[#68dba9] transition-colors">Reseller API &amp; CSV Feeds</Link></li>
              <li><span className="text-[#eaf1ff]/50">Blind Dropship Invoicing</span></li>
              <li><Link href="/customer/login" className="hover:text-[#68dba9] transition-colors">Supplier Portal Login</Link></li>
              <li><Link href="/admin/login" className="hover:text-[#eaf1ff]/60 transition-colors text-[#eaf1ff]/40 flex items-center gap-1"><Lock className="size-3" />Admin Login</Link></li>
            </ul>
          </div>

          {/* Col 3: Sourcing Departments */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Sourcing Departments</h4>
            <div className="w-5 h-0.5 bg-[#2563EB]" />
            <ul className="space-y-2 text-xs text-[#eaf1ff]/75">
              <li><Link href="/products" className="hover:text-white transition-colors">Commercial Catering Equipment</Link></li>
              <li><Link href="/products/c/refrigeration" className="hover:text-white transition-colors">Refrigeration &amp; Ovens</Link></li>
              <li><Link href="/products/c/commercial-kitchen-machines" className="hover:text-white transition-colors">Commercial Kitchen Machines</Link></li>
              <li><Link href="/products/c/kitchenware" className="hover:text-white transition-colors">Kitchenware</Link></li>
              <li><Link href="/products/c/warewashing" className="hover:text-white transition-colors">Warewashing &amp; Benches</Link></li>
              <li><Link href="/products/c/furniture" className="hover:text-white transition-colors">Furniture</Link></li>
              <li><Link href="/products?importSource=dropshipzone" className="hover:text-white transition-colors">Home &amp; Living Dropship</Link></li>
              <li><Link href="/categories" className="hover:text-white transition-colors">All Categories</Link></li>
            </ul>
          </div>

          {/* Col 4: Customer & Trade Care */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Customer &amp; Trade Care</h4>
            <div className="w-5 h-0.5 bg-[#2563EB]" />
            <ul className="space-y-2 text-xs text-[#eaf1ff]/75">
              <li><Link href="/delivery-information" className="hover:text-white transition-colors">Order Tracking &amp; Consignments</Link></li>
              <li><Link href="/delivery-information" className="hover:text-white transition-colors">Shipping &amp; Delivery Zones</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Square / Stripe / Direct Bank Transfer</Link></li>
              <li><Link href="/return-refund-policy" className="hover:text-white transition-colors">Warranty &amp; Commercial Returns</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-white transition-colors">ATO Compliant Tax Invoice Info</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQs</Link></li>
              <li>
                <a href={`mailto:${footer.email || 'admin@costplus100.com.au'}`} className="hover:text-white transition-colors flex items-center gap-1">
                  <Mail className="size-3 text-[#68dba9]" />{footer.email || 'admin@costplus100.com.au'}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 5: Logistics & Warehouses */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Logistics &amp; Warehouses</h4>
            <div className="w-5 h-0.5 bg-[#2563EB]" />
            <p className="text-xs text-[#eaf1ff]/70">Rapid dispatch directly from strategic Australian fulfilment hubs:</p>
            <ul className="space-y-2 text-xs text-[#eaf1ff]/75">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#68dba9]" style={{ fontSize: 15 }}>warehouse</span>
                Eastern Creek NSW 2766
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#68dba9]" style={{ fontSize: 15 }}>warehouse</span>
                Truganina VIC 3029
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#68dba9]" style={{ fontSize: 15 }}>warehouse</span>
                Pinkenba QLD 4008
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#68dba9]" style={{ fontSize: 15 }}>warehouse</span>
                Nisbets — Badgaly Rd, Campbelltown NSW
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#68dba9]" style={{ fontSize: 15 }}>warehouse</span>
                Simco — Blacktown NSW 2148
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#68dba9]" style={{ fontSize: 15 }}>local_shipping</span>
                Direct Depot Dispatch Network
              </li>
            </ul>
            <div className="pt-2 space-y-1 text-xs text-[#eaf1ff]/60">
              <p className="font-semibold text-[#eaf1ff]/80">Secure Payments</p>
              <div className="flex items-center gap-1.5 flex-wrap">
                <img src="/pyamentimages/visa.png" alt="Visa" className="h-5 object-contain rounded" />
                <img src="/pyamentimages/mastercard.png" alt="Mastercard" className="h-5 object-contain rounded" />
                <img src="/pyamentimages/amercianexpress.png" alt="Amex" className="h-5 object-contain rounded" />
                <img src="/pyamentimages/gpay.png" alt="Google Pay" className="h-5 object-contain rounded" />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-[#eaf1ff]/50">
          <p>&copy; {new Date().getFullYear()} <span className="font-semibold">Montalto Distribution</span> • ABN 84 629 184 902 • All Prices AUD inc GST unless toggled.</p>
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <Link href="/terms-and-conditions" className="hover:text-[#eaf1ff] transition-colors">Terms of Trade</Link>
            <Link href="/privacy-policy" className="hover:text-[#eaf1ff] transition-colors">Privacy Policy</Link>
            <span className="hover:text-[#eaf1ff] transition-colors cursor-pointer">Commercial Wholesale Agreement</span>
            <span className="hover:text-[#eaf1ff] transition-colors cursor-pointer">Security &amp; Payments</span>
          </div>
        </div>
      </div>

      <QuoteModal open={showQuoteModal} onClose={() => setShowQuoteModal(false)} />
    </footer>
  );
}