'use client'
import { useState, useEffect } from 'react';
;
import { X, ZoomIn, ChevronLeft, ChevronRight, ShoppingCart, Minus, Plus } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import type { Product } from '../types/product';

interface QuickViewDrawerProps {
  product: Product | null;
  onClose: () => void;
}

const SPEC_ROWS = [
  { label: 'Usable Capacity', field: 'capacity' },
  { label: 'Temperature Range', field: 'temperatureRange' },
  { label: 'Power & Electrical', field: 'power' },
  { label: 'Refrigerant Gas', field: 'refrigerant' },
  { label: 'Exterior Dimensions', field: 'dimensions' },
  { label: 'Internal Shelving', field: 'shelving' },
  { label: 'Chassis Construction', field: 'chassis' },
  { label: 'Defrost Cycle', field: 'defrost' },
];

export function QuickViewDrawer({ product, onClose }: QuickViewDrawerProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();

  useEffect(() => {
    setSelectedImage(0);
    setQty(1);
  }, [product?.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (product) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;

  const isDSZ = product.importSource === 'dropshipzone';
  const supplierLabel = isDSZ ? 'DSZ Direct' : 'Nisbets AU Hub';
  const supplierClass = isDSZ ? 'bg-[#D97706] text-white' : 'bg-[#2563EB] text-white';

  const images = [
    product.image || product.mainImageUrl,
    ...(product.allImages || product.galleryImages || []),
  ].filter(Boolean) as string[];
  if (images.length === 0) images.push('');

  const exPrice = product.price || 0;
  const incPrice = Math.round(exPrice * 1.1 * 100) / 100;
  const wasPrice = Number(product.wasPrice) || 0;
  const saving = wasPrice > exPrice ? Math.round((wasPrice - exPrice) * 100) / 100 : 0;
  const abn8Price = Math.round(exPrice * 0.92 * 100) / 100;
  const gstAmount = Math.round((incPrice - exPrice) * 100) / 100;

  const isRefrig = /refrig|fridge|freezer|chiller|cooler|ice/i.test((product.name || '') + (product.category || '') + ((product as any).categoryName || ''));

  const getSpec = (field: string): string => {
    const regex = new RegExp(field.replace(/([A-Z])/g, ' $1').trim(), 'i');
    const specs = product.specifications;
    if (Array.isArray(specs)) {
      const found = specs.find((s: any) => regex.test(s.name || s.label || s.key || ''));
      if (found) return String(found.value || found.val || found.data || '—');
    } else if (specs && typeof specs === 'object') {
      const key = Object.keys(specs).find(k => regex.test(k));
      if (key) return String((specs as any)[key]);
    } else if (typeof specs === 'string') {
      const match = specs.match(regex);
      if (match) return specs.substring(match.index!, match.index! + 60).split('\n')[0].trim();
    }
    return (product as any)[field] || '—';
  };

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) addItem(product);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="relative z-10 w-full max-w-[620px] bg-white h-screen shadow-2xl flex flex-col border-l border-slate-200">

        {/* Header */}
        <div className="flex-shrink-0 bg-[#F8FAFC] border-b border-[#E2E8F0] p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded ${supplierClass}`}>
                {supplierLabel}
              </span>
              <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border ${
                product.inStock
                  ? 'bg-[#ECFDF5] text-[#059669] border-emerald-200'
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full inline-block ${product.inStock ? 'bg-[#059669]' : 'bg-red-500'}`} />
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-200 text-[#565e74] hover:text-slate-900 transition-colors"
              title="Close"
            >
              <X className="size-5" />
            </button>
          </div>
          <h2 className="text-[17px] font-bold text-slate-900 leading-snug">
            {product.name}
          </h2>
          <div className="flex items-center gap-3 text-xs text-[#565e74]">
            <span>SKU: <strong className="text-slate-800">{product.code || product.sku || product.id}</strong></span>
            {product.barcode && (
              <>
                <span>•</span>
                <span>Barcode: <span className="font-mono text-slate-700">{product.barcode}</span></span>
              </>
            )}
            <span className="flex items-center gap-0.5 text-[#2563EB] font-medium">
              <span className="material-symbols-outlined text-[13px]">verified</span>
              {isDSZ ? 'Dropship Direct' : 'Nisbets Direct Line'}
            </span>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">

          {/* Image panel */}
          <div className="bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] p-3 relative">
            {isRefrig && (
              <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
                <span className="bg-[#2563EB] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm uppercase tracking-wide">
                  Climate Class 4
                </span>
                <span className="bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm uppercase tracking-wide">
                  32°C Ambient Rated
                </span>
              </div>
            )}
            <div className="absolute top-3 right-3 z-10">
              <button className="bg-white/90 hover:bg-white p-1.5 rounded-full border border-[#E2E8F0] shadow-sm text-[#565e74] hover:text-[#2563EB] transition-colors">
                <ZoomIn className="size-4" />
              </button>
            </div>
            <div className="w-full h-56 flex items-center justify-center">
              {images[selectedImage] ? (
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="h-full object-contain mix-blend-multiply"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-[#565e74]">
                  <span className="material-symbols-outlined text-5xl">image_not_supported</span>
                  <span className="text-xs">No image available</span>
                </div>
              )}
            </div>
            {/* Thumbnails */}
            <div className="flex items-center gap-2 mt-3 justify-center">
              {Array.from({ length: 4 }).map((_, i) => {
                const thumb = images[i];
                const isSelected = i === selectedImage;
                return (
                  <button
                    key={i}
                    onClick={() => thumb && setSelectedImage(i)}
                    className={`w-12 h-12 rounded border-2 bg-white p-0.5 flex items-center justify-center transition-all ${
                      isSelected ? 'border-[#2563EB] shadow-sm' : 'border-[#E2E8F0] opacity-70 hover:opacity-100'
                    }`}
                  >
                    {thumb ? (
                      <img src={thumb} alt="" className="h-full object-contain" />
                    ) : (
                      <span className="text-[9px] text-[#565e74] font-medium text-center leading-tight px-0.5">
                        {['Front','Side','Detail','Tech'][i]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price box */}
          <div className="bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <div>
                {wasPrice > exPrice && (
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[#565e74] line-through text-[13px]">${wasPrice.toFixed(2)} Ex</span>
                    <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-1.5 py-0.5 rounded">
                      Save ${saving.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline gap-1.5">
                  <span
                    className="text-[26px] font-black text-[#2563EB]"
                    style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                  >
                    ${exPrice.toFixed(2)}
                  </span>
                  <span className="text-sm text-[#565e74] font-medium">Ex GST</span>
                </div>
                <div className="text-sm text-[#565e74]">${incPrice.toFixed(2)} Inc GST</div>
              </div>
            </div>
            {/* ABN trade rate */}
            <div className="bg-amber-50 border border-amber-200 rounded px-3 py-2">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-amber-800">
                <span className="material-symbols-outlined text-[14px]">business_center</span>
                ABN Trade Rate — Save additional 8%
              </div>
              <div className="text-[11px] text-amber-700 mt-0.5">Supply your ABN at checkout to unlock trade pricing</div>
            </div>
            {/* Tax breakdown */}
            <div className="grid grid-cols-3 gap-2 text-center text-[11px] border-t border-[#E2E8F0] pt-3">
              <div>
                <div className="font-bold text-[#0b1c30]">${abn8Price.toFixed(2)}</div>
                <div className="text-[#565e74]">ABN Price Ex</div>
              </div>
              <div>
                <div className="font-bold text-[#0b1c30]">${gstAmount.toFixed(2)}</div>
                <div className="text-[#565e74]">GST (10%)</div>
              </div>
              <div>
                <div className="font-bold text-[#2563EB]">${(abn8Price + gstAmount).toFixed(2)}</div>
                <div className="text-[#565e74]">Total Inc GST</div>
              </div>
            </div>
          </div>

          {/* Technical specs */}
          <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <span className="text-[13px] font-bold text-[#0b1c30]">Technical Specifications</span>
              {product.documents?.[0]?.url && (
                <a
                  href={product.documents[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold text-[#2563EB] hover:underline flex items-center gap-0.5"
                >
                  Full Data Sheet ↗
                </a>
              )}
            </div>
            <table className="w-full text-[12px]">
              <tbody>
                {SPEC_ROWS.map((row, i) => (
                  <tr key={row.field} className={i % 2 === 0 ? 'bg-[#F8FAFC]' : 'bg-white'}>
                    <td className="px-4 py-2 font-medium text-[#565e74] w-1/2">{row.label}</td>
                    <td className="px-4 py-2 text-[#0b1c30]">{getSpec(row.field)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add to cart */}
          <div className="flex flex-col gap-3 pb-4">
            <div className="flex items-center gap-3">
              {/* Qty stepper */}
              <div className="flex items-center border border-[#E2E8F0] rounded-lg overflow-hidden bg-white">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="px-3 py-2.5 hover:bg-[#F8FAFC] transition-colors text-[#565e74]"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="px-4 py-2.5 font-bold text-sm text-[#0b1c30] min-w-[40px] text-center">{qty}</span>
                <button
                  onClick={() => setQty(q => q + 1)}
                  className="px-3 py-2.5 hover:bg-[#F8FAFC] transition-colors text-[#565e74]"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
              {/* Add to cart btn */}
              <button
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="flex-1 flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm py-2.5 rounded-lg transition-colors"
              >
                <ShoppingCart className="size-4" />
                Add to Unified Cart
              </button>
            </div>
            <Link
              href={`/products/${product.id}`}
              onClick={onClose}
              className="text-center text-sm font-semibold text-[#2563EB] hover:text-blue-700 transition-colors"
            >
              View Full Product →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
