'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { getApplicableMultibuyOption } from '@/utils/multibuy';
import { calculateBOGODiscounts, type BOGOCalculationResult } from '@/utils/bogoCalculator';
import { useState, useEffect } from 'react';

function getDirectPrice(product: any, quantity: number): number {
  const promoPrice = product.promotionalPrice;
  if (promoPrice !== undefined && promoPrice !== null && parseFloat(promoPrice) > 0) {
    return parseFloat(promoPrice);
  }
  const multibuyOption = getApplicableMultibuyOption(product, quantity);
  if (multibuyOption) return multibuyOption.price;
  return product.price;
}

export function Cart() {
  const { cart, removeFromCart, updateQuantity, getCartTotal } = useCart();
  const router = useRouter();
  const [bogoResult, setBogoResult] = useState<BOGOCalculationResult | null>(null);
  const [customerDiscountPercentage, setCustomerDiscountPercentage] = useState(0);
  const [canBuyAtCostPrice, setCanBuyAtCostPrice] = useState(false);
  const [gstMode, setGstMode] = useState<'ex' | 'inc'>('ex');

  useEffect(() => {
    try {
      const customerStr = localStorage.getItem('customer');
      if (customerStr) {
        const customer = JSON.parse(customerStr);
        const costPriceAccess = customer?.can_see_cost_price || false;
        const discountPercentage = customer?.discount_percentage || 0;
        setCanBuyAtCostPrice(costPriceAccess);
        if (!costPriceAccess && discountPercentage > 0) {
          setCustomerDiscountPercentage(discountPercentage);
        }
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (cart.length > 0) {
      calculateBOGODiscounts(cart).then(result => setBogoResult(result));
    } else {
      setBogoResult(null);
    }
  }, [cart]);

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <div className="w-24 h-24 rounded-full bg-[#e5eeff] flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-5xl text-[#004ac6]">shopping_bag</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0b1c30] mb-3" style={{fontFamily:'Plus Jakarta Sans, sans-serif'}}>Your Cart is Empty</h1>
          <p className="text-[#434655] mb-8 text-sm">Start building your wholesale order — browse 30,000+ SKUs across Nisbets, Dropshipzone & Commercial Direct.</p>
          <Link href="/products" className="inline-flex items-center gap-2 bg-[#2563eb] text-white font-semibold px-6 py-3 rounded-lg hover:bg-[#004ac6] transition-colors text-sm">
            <span className="material-symbols-outlined text-sm">storefront</span>
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => {
      const effectivePrice = getDirectPrice(item.product, item.quantity);
      return total + effectivePrice * item.quantity;
    }, 0);
  };

  const originalTotal = calculateSubtotal();
  const bogoDiscount = bogoResult?.totalDiscount ?? 0;
  const adjustedTotal = originalTotal - bogoDiscount;
  const gst = adjustedTotal * 0.1;
  const finalTotal = adjustedTotal + gst;

  const MIN_ORDER = 300;
  const belowMinOrder = originalTotal < MIN_ORDER;
  const remainingForMin = MIN_ORDER - originalTotal;

  const hasAgeRestrictedItems = cart.some(item => item.product.ageRestricted);
  const ageRestrictedCount = cart.filter(item => item.product.ageRestricted).length;

  const dszItems = cart.filter(item => item.product.importSource === 'dropshipzone');
  const nisbetsItems = cart.filter(item => item.product.importSource !== 'dropshipzone');

  const totalItems = cart.reduce((c, i) => c + i.quantity, 0);
  const supplierCount = [nisbetsItems.length > 0, dszItems.length > 0].filter(Boolean).length;

  const displayPrice = (exGst: number) => gstMode === 'inc' ? exGst * 1.1 : exGst;
  const priceLabel = gstMode === 'inc' ? 'inc GST' : 'ex GST';

  const renderCartItem = (item: any) => {
    const effectivePrice = getDirectPrice(item.product, item.quantity);
    const multibuyOption = getApplicableMultibuyOption(item.product, item.quantity);
    const lineTotal = effectivePrice * item.quantity;

    return (
      <div key={item.product.id} className="flex flex-col md:flex-row gap-4 bg-white rounded-lg p-4">
        {/* Image */}
        <div className="w-full md:w-36 h-36 rounded-lg bg-[#eff4ff] overflow-hidden shrink-0 relative flex items-center justify-center">
          {item.product.image ? (
            <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover rounded-lg" />
          ) : (
            <span className="material-symbols-outlined text-4xl text-[#737686]">image</span>
          )}
          {(item.product as any).promotionalPrice && (
            <span className="absolute top-2 left-2 bg-[#213145] text-[#eaf1ff] text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-tight">PROMO</span>
          )}
        </div>

        {/* Details */}
        <div className="flex-1 flex flex-col justify-between gap-2 min-w-0">
          <div className="flex flex-col gap-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] text-[#434655] uppercase tracking-wider font-semibold">SKU: {item.product.sku || item.product.code || item.product.id}</span>
                <Link href={`/products/${item.product.id}`}>
                  <h3 className="text-base font-bold text-[#0b1c30] hover:text-[#004ac6] transition-colors leading-snug">{item.product.name}</h3>
                </Link>
              </div>
              <button
                onClick={() => removeFromCart(item.product.id)}
                className="text-[#737686] hover:text-[#ba1a1a] transition-colors p-1 rounded hover:bg-[#ffdad6]/30 shrink-0"
                aria-label="Remove item"
              >
                <span className="material-symbols-outlined text-[20px]">delete</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-1">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#006243] bg-[#eff4ff] px-2 py-0.5 rounded">
                <span className="material-symbols-outlined text-[12px]">check_circle</span> In Stock
              </span>
              {item.product.ageRestricted && (
                <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">18+</span>
              )}
              {canBuyAtCostPrice && item.product.costPrice && !(item.product as any).promotionalPrice && (
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">COST PRICE</span>
              )}
              {!canBuyAtCostPrice && customerDiscountPercentage > 0 && !(item.product as any).promotionalPrice && (
                <span className="text-[10px] font-bold text-[#006243] bg-[#eff4ff] px-2 py-0.5 rounded">-{customerDiscountPercentage}% VIP</span>
              )}
              {multibuyOption && (
                <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                  {multibuyOption.quantity}+ @ ${multibuyOption.price.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          {/* Qty + Price */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center bg-[#eff4ff] rounded-lg p-0.5">
              <button
                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                className="w-8 h-8 flex items-center justify-center text-[#0b1c30] hover:bg-[#dce9ff] rounded transition-colors font-bold"
                aria-label="Decrease quantity"
              >-</button>
              <span className="w-9 text-center text-[12px] font-bold text-[#0b1c30]">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                className="w-8 h-8 flex items-center justify-center text-[#0b1c30] hover:bg-[#dce9ff] rounded transition-colors font-bold"
                aria-label="Increase quantity"
              >+</button>
            </div>

            <div className="text-right ml-auto">
              <div className="text-base font-bold text-[#0b1c30] leading-tight">
                ${displayPrice(lineTotal).toFixed(2)} <span className="text-[10px] font-normal text-[#434655]">{priceLabel}</span>
              </div>
              <div className="text-[11px] text-[#434655]">${effectivePrice.toFixed(2)} ea ex GST</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderConsignment = (items: any[], consignmentNum: number, total: number, label: string, sublabel: string, hub: string, icon: string, freightType: string) => {
    if (items.length === 0) return null;
    return (
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Consignment Header */}
        <div className="p-4 bg-[#e5eeff] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#213145] text-[#85f8c4] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">{icon}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#434655]">Consignment {consignmentNum} of {supplierCount}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#006243]"></span>
                <span className="text-[10px] font-semibold text-[#006243]">{freightType}</span>
              </div>
              <h2 className="text-base font-bold text-[#0b1c30]">{label}</h2>
              <div className="flex items-center gap-1.5 text-sm text-[#434655] mt-0.5">
                <span className="material-symbols-outlined text-[14px] text-[#004ac6]">warehouse</span>
                <span>Dispatched from: <strong>{hub}</strong></span>
              </div>
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#434655] bg-white px-2.5 py-1 rounded-lg shrink-0 self-start md:self-auto">
            {items.length} item{items.length > 1 ? 's' : ''}
          </span>
        </div>

        {/* Items */}
        <div className="p-4 flex flex-col gap-4">
          {items.map(item => renderCartItem(item))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff]">
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-6 lg:py-8">

        {/* Progress Stepper */}
        <div className="mb-6 bg-white p-4 rounded-xl shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#004ac6] text-white flex items-center justify-center text-[11px] font-bold">1</span>
              <span className="text-base font-bold text-[#004ac6]">Cart Review</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#dbe1ff] text-[#00174b] uppercase tracking-wider">{totalItems} Items</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-[#737686]">
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              <span className="w-6 h-6 rounded-full bg-[#dce9ff] text-[#434655] flex items-center justify-center text-[11px] font-semibold">2</span>
              <span className="text-[12px] text-[#434655]">Delivery &amp; Site Access</span>
            </div>
            <div className="hidden md:flex items-center gap-2 text-[#737686]">
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              <span className="w-6 h-6 rounded-full bg-[#dce9ff] text-[#434655] flex items-center justify-center text-[11px] font-semibold">3</span>
              <span className="text-[12px] text-[#434655]">Payment &amp; Tax Invoice</span>
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-[#006243]">
              <span className="material-symbols-outlined text-[16px]" style={{fontVariationSettings:"'FILL' 1"}}>lock</span>
              <span className="font-semibold">256-Bit Sovereign SSL Encrypted</span>
            </div>
          </div>
        </div>

        {/* Page Title */}
        <div className="mb-6 flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-2xl font-bold text-[#0b1c30] tracking-tight" style={{fontFamily:'Plus Jakarta Sans, sans-serif'}}>Shopping Cart &amp; Multi-Supplier Dispatch</h1>
          </div>

          {/* Multi-Supplier Banner */}
          {supplierCount > 1 && (
            <div className="bg-[#eff4ff] rounded-xl p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#2563eb] text-white flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">alt_route</span>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold text-[#0b1c30]">Multi-Supplier Direct Dispatch Active</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#85f8c4] text-[#002114] font-bold tracking-wide">{supplierCount} LOGISTICS HUBS CONSOLIDATED</span>
                  </div>
                  <p className="text-sm text-[#434655] mt-0.5">Your order is fulfilled from {supplierCount} certified Australian distribution centers with a single unified ATO-compliant Tax Invoice.</p>
                </div>
              </div>
            </div>
          )}

          {/* Warnings */}
          {belowMinOrder && (
            <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-300/50 rounded-xl">
              <span className="material-symbols-outlined text-amber-500 text-xl mt-0.5">warning</span>
              <div>
                <p className="text-sm font-bold text-[#0b1c30]">Minimum Order $300 Ex GST</p>
                <p className="text-xs text-[#434655] mt-0.5">Add <strong>${remainingForMin.toFixed(2)}</strong> more to reach the minimum order amount.</p>
              </div>
            </div>
          )}
          {hasAgeRestrictedItems && (
            <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-300/50 rounded-xl">
              <span className="material-symbols-outlined text-orange-500 text-xl mt-0.5">18_up_rating</span>
              <div>
                <p className="text-sm font-bold text-[#0b1c30]">Age Verification Required</p>
                <p className="text-xs text-[#434655] mt-0.5">Your cart contains {ageRestrictedCount} age-restricted item{ageRestrictedCount > 1 ? 's' : ''}. You will need to verify you are 18+ during checkout.</p>
              </div>
            </div>
          )}
        </div>

        {/* 2-col layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* LEFT: Consignments */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {renderConsignment(nisbetsItems, 1, nisbetsItems.reduce((s, i) => s + getDirectPrice(i.product, i.quantity) * i.quantity, 0), 'Commercial Catering & Kitchen Equipment', 'Nisbets Australia', 'Nisbets Logistics — Badgally Rd, Campbelltown NSW', 'restaurant', 'Heavy Freight Linehaul')}
            {renderConsignment(dszItems, nisbetsItems.length > 0 ? 2 : 1, dszItems.reduce((s, i) => s + getDirectPrice(i.product, i.quantity) * i.quantity, 0), 'Dropship Home, Facilities & Office', 'Dropshipzone Australia', 'Dropshipzone Hub — Truganina VIC 3029', 'local_shipping', 'Standard Parcel Courier')}

            {/* Procurement tools */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <Link href="/products" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#e5eeff] text-[#0b1c30] text-[12px] font-semibold hover:bg-[#dce9ff] transition-colors">
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                Continue Shopping
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <button className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white shadow-sm hover:bg-[#eff4ff] transition-colors text-[#0b1c30] text-[12px] font-semibold" type="button">
                  <span className="material-symbols-outlined text-[18px] text-[#004ac6]">picture_as_pdf</span>
                  Save as PDF Quotation
                </button>
                <button className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white shadow-sm hover:bg-[#eff4ff] transition-colors text-[#0b1c30] text-[12px] font-semibold" type="button">
                  <span className="material-symbols-outlined text-[18px] text-[#006243]">share</span>
                  Share with Procurement
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Order Summary */}
          <div className="lg:col-span-4 flex flex-col gap-4 sticky top-28">
            <div className="bg-white rounded-xl shadow-md p-5 flex flex-col gap-4">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#dce9ff]">
                <div>
                  <h2 className="text-base font-bold text-[#0b1c30]" style={{fontFamily:'Plus Jakarta Sans, sans-serif'}}>Consolidated Order Summary</h2>
                  <span className="text-[10px] text-[#434655]">Instant GST Credit Verified</span>
                </div>
                <div className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#eff4ff] text-[11px] font-bold text-[#0b1c30]">
                  <span className="material-symbols-outlined text-[14px] text-[#004ac6]">verified</span>
                  ATO Tax Seal
                </div>
              </div>

              {/* GST Toggle */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#eff4ff] text-sm">
                <span className="text-[12px] text-[#434655]">Pricing Mode:</span>
                <div className="flex items-center bg-[#dce9ff]/60 rounded-full p-0.5">
                  <button
                    onClick={() => setGstMode('ex')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${gstMode === 'ex' ? 'bg-[#004ac6] text-white' : 'text-[#434655] hover:text-[#0b1c30]'}`}
                  >EX GST (B2B)</button>
                  <button
                    onClick={() => setGstMode('inc')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${gstMode === 'inc' ? 'bg-[#004ac6] text-white' : 'text-[#434655] hover:text-[#0b1c30]'}`}
                  >INC GST</button>
                </div>
              </div>

              {/* Line items */}
              <div className="flex flex-col gap-2 text-sm">
                <div className="flex items-center justify-between text-[#434655]">
                  <span>Merchandise Subtotal ({totalItems} items):</span>
                  <span className="font-semibold text-[#0b1c30]">${displayPrice(originalTotal).toFixed(2)}</span>
                </div>

                {bogoDiscount > 0 && bogoResult?.appliedSpecials.map((special, i) => (
                  <div key={i} className="flex justify-between text-[#006243] text-xs">
                    <span className="flex-1 pr-2">{special.description}</span>
                    <span className="font-semibold">-${displayPrice(special.discountAmount).toFixed(2)}</span>
                  </div>
                ))}

                {bogoDiscount > 0 && (
                  <div className="flex justify-between text-[#006243] font-semibold">
                    <span>Total Savings</span>
                    <span>-${displayPrice(bogoDiscount).toFixed(2)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[#434655] pt-1">
                  <span className="flex items-center gap-1">
                    Australian GST (10%):
                    <span className="text-[10px] px-1.5 rounded bg-[#eff4ff] text-[#0b1c30]">10%</span>
                  </span>
                  <span className="font-semibold text-[#0b1c30]">${gst.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-[#434655]">
                  <span>Freight</span>
                  <span className="text-[#0b1c30]">Calculated at checkout</span>
                </div>

                <div className="border-t border-[#dce9ff] pt-3 flex justify-between font-bold text-base">
                  <span className="text-[#0b1c30]">Total {gstMode === 'inc' ? 'Inc' : 'Ex'} GST</span>
                  <span className="text-[#004ac6]">${displayPrice(adjustedTotal).toFixed(2)}</span>
                </div>
                <p className="text-[11px] text-[#434655]">
                  {gstMode === 'ex'
                    ? `+$${gst.toFixed(2)} GST = $${finalTotal.toFixed(2)} inc GST`
                    : `Incl. $${gst.toFixed(2)} GST — Ex GST: $${adjustedTotal.toFixed(2)}`}
                </p>
              </div>

              {belowMinOrder && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700 font-semibold">
                  Add ${remainingForMin.toFixed(2)} more to reach $300 minimum order
                </div>
              )}

              <button
                onClick={() => {
                  import('../utils/track').then(({ track }) => track('checkout_started', { page: '/cart' }));
                  router.push('/checkout');
                }}
                disabled={belowMinOrder}
                className="w-full h-12 bg-[#2563eb] text-white font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-[#004ac6] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-sm"
              >
                <span className="material-symbols-outlined text-sm">shopping_cart_checkout</span>
                Proceed to Secure Checkout
              </button>

              {/* Trust badges */}
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                {[
                  { icon: 'lock', label: '256-Bit SSL' },
                  { icon: 'local_shipping', label: 'Fast Dispatch' },
                  { icon: 'receipt_long', label: 'ATO Invoice' },
                ].map(b => (
                  <div key={b.label} className="flex flex-col items-center gap-1">
                    <span className="material-symbols-outlined text-[#004ac6] text-xl">{b.icon}</span>
                    <span className="text-[10px] text-[#434655]">{b.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
