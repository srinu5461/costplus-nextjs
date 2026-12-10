'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react';
import { useParams,  useSearchParams } from 'next/navigation';
import { Loader2, AlertCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '@/lib/supabase';

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-d1fbc049`;

export function OrderConfirmation() {
  const { orderId: orderIdFromParams } = useParams();
  const searchParams = useSearchParams();
  const orderIdFromQuery = searchParams.get('orderId');
  const orderId = orderIdFromParams || orderIdFromQuery;
  const paymentMethod = searchParams.get('method');

  const [order, setOrder] = useState<any>(null);
  const [bankDetails, setBankDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`${API_URL}/payment/order/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) {
        throw new Error('Order not found');
      }

      const data = await response.json();
      setOrder(data);

      // If this is a bank transfer order, fetch bank details (fall back to hardcoded)
      if (paymentMethod === 'bank-transfer') {
        const defaultBank = {
          bankName: 'St George Bank',
          accountName: 'Montalto Distribution Group',
          bsb: '112-879',
          accountNumber: '459325491',
        };
        try {
          const bankResponse = await fetch(`${API_URL}/settings/bank-details`, {
            headers: { 'Authorization': `Bearer ${publicAnonKey}` },
          });
          if (bankResponse.ok) {
            const bankData = await bankResponse.json();
            setBankDetails(bankData.success && bankData.bankDetails ? bankData.bankDetails : defaultBank);
          } else {
            setBankDetails(defaultBank);
          }
        } catch (error) {
          console.error('Failed to fetch bank details:', error);
          setBankDetails(defaultBank);
        }
      }
    } catch (err) {
      console.error('Failed to fetch order:', err);
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="size-12 animate-spin mx-auto text-[#004ac6] mb-4" />
          <p className="text-[#434655]">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] flex items-center justify-center px-4">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-red-100 size-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="size-12 text-red-600" />
          </div>
          <h1 className="text-3xl mb-4 font-bold text-[#0b1c30] font-['Plus_Jakarta_Sans']">Order Not Found</h1>
          <p className="text-[#434655] mb-8">We couldn't find the order you're looking for.</p>
          <Link href="/products">
            <button className="px-6 py-3 bg-[#004ac6] hover:bg-[#003a9e] text-white font-bold rounded-xl transition-colors">
              Continue Shopping
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const shippingInfo = order.shipping?.[0] || {};
  const orderItems = order.order_items || [];

  // Debug: Log full order object and shipping details
  console.log('📦 ========== ORDER CONFIRMATION DEBUG ==========');
  console.log('📦 Full Order Object:', JSON.stringify(order, null, 2));
  console.log('📦 Shipping Method Check:', {
    'order.shippingMethod': order.shippingMethod,
    'order.shipping_method': order.shipping_method,
    'order.usePickup': order.usePickup,
    'order.shipping_amount': order.shipping_amount,
    'order.shippingCost': order.shippingCost,
    'Is Quote (shippingMethod)': order.shippingMethod === 'quote',
    'Is Quote (shipping_method)': order.shipping_method === 'quote',
    'Will Show': (order.shippingMethod === 'quote' || order.shipping_method === 'quote')
      ? 'Quote Sent Separately'
      : 'Something else'
  });
  console.log('📦 ============================================');

  return (
    <div className="min-h-screen bg-[#f8f9ff] py-4 md:py-8">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#434655] mb-4 font-medium">
          <Link href="/products" className="hover:text-[#004ac6] transition-colors">Wholesale Catalog</Link>
          <span>/</span>
          <span className="hover:text-[#004ac6] cursor-pointer">Commercial Cart</span>
          <span>/</span>
          <span className="text-[#0b1c30] font-semibold flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-[#006243]">check_circle</span>
            Order #CP100-{order.id}
          </span>
        </div>

        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#2563eb] via-[#004ac6] to-[#003893] text-white p-6 md:p-8 shadow-xl mb-6">
          <div className="absolute right-0 top-0 bottom-0 w-1/4 opacity-10 flex items-center justify-end pr-8 pointer-events-none">
            <span className="material-symbols-outlined text-[180px]">local_shipping</span>
          </div>
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 rounded-full text-[11px] font-bold uppercase tracking-wide">
                <span className="material-symbols-outlined text-[14px]">verified_user</span>
                {paymentMethod === 'bank-transfer' ? 'Order Created — Awaiting Payment' : 'Commercial Order Confirmed & Payment Authorized'}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold font-['Plus_Jakarta_Sans'] tracking-tight">
                {paymentMethod === 'bank-transfer'
                  ? 'Your order is queued — complete bank transfer to dispatch.'
                  : 'Thank you! Your consignment is queued for dispatch.'}
              </h1>
              <p className="text-sm text-blue-100 max-w-2xl leading-relaxed">
                Order <span className="font-bold text-white">#ORD-{order.id}</span> placed on{' '}
                <span className="font-semibold text-white">
                  {new Date(order.created_at).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>.
                {paymentMethod !== 'bank-transfer' && (
                  <> Consolidated payment of <span className="font-bold text-white">${(order.total_amount || order.total || 0).toFixed(2)} AUD (Inc. GST)</span> authorized.</>
                )}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0">
              <Link href="/products">
                <button className="px-5 py-3 rounded-lg bg-white text-[#004ac6] font-bold text-sm hover:bg-blue-50 transition-all shadow-md flex items-center justify-center gap-2 w-full">
                  <span className="material-symbols-outlined text-[18px]">storefront</span>
                  Continue Shopping
                </button>
              </Link>
              <Link href="/">
                <button className="px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 w-full">
                  <span className="material-symbols-outlined text-[18px]">home</span>
                  Back to Home
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Bank Transfer Instructions */}
        {paymentMethod === 'bank-transfer' && bankDetails && (
          <div className="bg-white rounded-xl border-2 border-[#dce9ff] p-5 mb-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-[#004ac6] text-[20px]">account_balance</span>
              <h2 className="text-base font-bold text-[#0b1c30] font-['Plus_Jakarta_Sans']">Bank Transfer Payment Instructions</h2>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
              <p className="text-sm font-semibold text-amber-900 mb-1">⏱️ Payment Due Within 3 Business Days</p>
              <p className="text-xs text-amber-800">Your order will be processed once payment is verified.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-[#eff4ff] rounded-lg p-3">
                <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-1">Bank Name</p>
                <p className="font-bold text-[#0b1c30] text-sm">{bankDetails.bankName}</p>
              </div>
              <div className="bg-[#eff4ff] rounded-lg p-3">
                <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-1">Account Name</p>
                <p className="font-bold text-[#0b1c30] text-sm">{bankDetails.accountName}</p>
              </div>
              <div className="bg-[#eff4ff] rounded-lg p-3">
                <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-1">BSB</p>
                <p className="font-bold text-[#0b1c30] font-mono text-base">{bankDetails.bsb}</p>
              </div>
              <div className="bg-[#eff4ff] rounded-lg p-3">
                <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-1">Account Number</p>
                <p className="font-bold text-[#0b1c30] font-mono text-base">{bankDetails.accountNumber}</p>
              </div>
              <div className="bg-[#eff4ff] rounded-lg p-3 col-span-2">
                <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-1">Payment Amount</p>
                {order.shippingMethod === 'quote' || order.shipping_method === 'quote' ? (
                  <p className="font-bold text-amber-600 text-base">Quote Sent Separately</p>
                ) : (
                  <p className="font-bold text-[#004ac6] text-xl">${(order.total_amount || order.total || 0).toFixed(2)} AUD</p>
                )}
              </div>
            </div>
            <div className="bg-[#0b1c30] text-white rounded-xl p-4 flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] text-[#8fa3bd] uppercase tracking-wider mb-1">Payment Reference (REQUIRED)</p>
                <p className="font-mono font-bold text-lg">ORD-{order.id}</p>
              </div>
              <span className="material-symbols-outlined text-[#7ba7e0] text-[32px]">content_copy</span>
            </div>
            <div className="space-y-1 text-sm text-[#434655]">
              <p className="font-bold text-[#0b1c30] mb-2">What happens next?</p>
              {(order.shippingMethod === 'quote' || order.shipping_method === 'quote') ? (
                <ol className="list-decimal list-inside space-y-1 ml-2 text-xs">
                  <li>We'll calculate your shipping cost and email you a quote within 1 business day</li>
                  <li>Once you approve the quote, transfer the total amount to the bank account above</li>
                  <li>Use Order ID <strong>ORD-{order.id}</strong> as your payment reference</li>
                  <li>Payment verification usually takes 1–2 business days</li>
                  <li>We'll email you once payment is confirmed and your order ships</li>
                </ol>
              ) : (
                <ol className="list-decimal list-inside space-y-1 ml-2 text-xs">
                  <li>Transfer ${(order.total_amount || order.total || 0).toFixed(2)} to the bank account above</li>
                  <li>Use Order ID <strong>ORD-{order.id}</strong> as your payment reference</li>
                  <li>Payment verification usually takes 1–2 business days</li>
                  <li>We'll email you once payment is confirmed and your order ships</li>
                </ol>
              )}
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* Left 8 col */}
          <div className="lg:col-span-8 space-y-5">

            {/* Order Status / Dispatch Flow */}
            <div className="bg-white rounded-xl border border-[#dce9ff] p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-[#004ac6] text-[20px]">local_shipping</span>
                <h2 className="text-base font-bold text-[#0b1c30] font-['Plus_Jakarta_Sans']">Multi-Consignment Dispatch Flow</h2>
              </div>
              <div className="space-y-3">
                {paymentMethod === 'bank-transfer' ? (
                  <>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
                      <span className="material-symbols-outlined text-amber-600 text-[20px]">schedule</span>
                      <div>
                        <p className="font-semibold text-sm text-[#0b1c30]">Awaiting Payment</p>
                        <p className="text-xs text-[#434655]">Bank transfer pending — payment due within 3 business days</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-[#eff4ff]">
                      <span className="material-symbols-outlined text-[#c3c6d7] text-[20px]">inventory_2</span>
                      <div>
                        <p className="font-semibold text-sm text-[#434655]">Processing Order</p>
                        <p className="text-xs text-[#434655]">Will begin after payment confirmation</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-[#eff4ff]">
                      <span className="material-symbols-outlined text-[#c3c6d7] text-[20px]">local_shipping</span>
                      <div>
                        <p className="font-semibold text-sm text-[#434655]">Awaiting Shipment</p>
                        <p className="text-xs text-[#434655]">After payment: Estimated dispatch 1–2 business days</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-[#e6f4ee] border border-[#b6dece]">
                      <span className="material-symbols-outlined text-[#006243] text-[20px]">check_circle</span>
                      <div>
                        <p className="font-semibold text-sm text-[#0b1c30]">Payment Confirmed</p>
                        <p className="text-xs text-[#434655]">
                          {new Date(order.created_at).toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-[#eff4ff] border border-[#dce9ff]">
                      <span className="material-symbols-outlined text-[#004ac6] text-[20px]">inventory_2</span>
                      <div>
                        <p className="font-semibold text-sm text-[#0b1c30]">Processing Order</p>
                        <p className="text-xs text-[#434655]">Your order is being prepared for linehaul allocation</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-[#eff4ff]">
                      <span className="material-symbols-outlined text-[#c3c6d7] text-[20px]">local_shipping</span>
                      <div>
                        <p className="font-semibold text-sm text-[#434655]">Awaiting Shipment</p>
                        <p className="text-xs text-[#434655]">Estimated dispatch: 1–2 business days</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-xl border border-[#dce9ff] p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#004ac6] text-[20px]">inventory_2</span>
                  <h2 className="text-base font-bold text-[#0b1c30] font-['Plus_Jakarta_Sans']">Order Items</h2>
                </div>
                <span className="bg-[#2563eb] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {orderItems.length} line{orderItems.length !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="space-y-4">
                {orderItems.map((item: any, index: number) => {
                  // Handle both formats: nested product object OR flat item structure
                  const itemName = item.product?.name || item.productName || item.name || 'Product';
                  const itemImage = item.image || item.product?.image || '/placeholder.png';
                  const itemCode = item.product?.code || item.product?.productCode || item.productCode || item.code || 'N/A';
                  const itemPrice = item.product?.price || item.price || 0;
                  const itemQuantity = item.quantity || 1;
                  const itemUropaMessageEnum = item.uropaMessageEnum || item.product?.uropaMessageEnum || '';
                  const itemUropaShipDirect = item.uropaShipDirect || item.product?.uropaShipDirect || '';
                  const itemPromisedDate = item.uropaPromisedDate || item.product?.uropaPromisedDate || '';
                  const itemBackorderMsg = item.backorderMessage || item.product?.uropaAvailabilityMessage || '';
                  const itemIsDirectShip = itemUropaMessageEnum === 'AM_DIRECT' || itemUropaShipDirect === 'DIRECT'
                    || itemBackorderMsg.toLowerCase().includes('despatch') || itemBackorderMsg.toLowerCase().includes('supplier');

                  return (
                    <div key={index} className="flex gap-3 p-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff]">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-[#dce9ff] flex-shrink-0">
                        <img
                          src={itemImage}
                          alt={itemName}
                          className="w-full h-full object-contain p-1"
                          onError={(e) => {
                            const t = e.target as HTMLImageElement;
                            t.src = '/placeholder.png';
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-[#0b1c30] leading-tight mb-0.5">{itemName}</p>
                        <p className="text-[11px] text-[#434655] mb-1">SKU: {itemCode}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-[#434655]">Qty: {itemQuantity}</span>
                          <span className="font-black text-sm text-[#004ac6]">${(itemPrice * itemQuantity).toFixed(2)}</span>
                        </div>
                        {itemIsDirectShip && (
                          <div className="flex items-start gap-1.5 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1.5 mt-2">
                            <span className="text-amber-600 text-sm shrink-0">⚠️</span>
                            <p className="text-xs text-amber-800 font-medium leading-snug">
                              Dispatched by supplier — our team will confirm availability and contact you before dispatch.
                            </p>
                          </div>
                        )}
                        {!itemIsDirectShip && itemPromisedDate && (
                          <div className="flex items-start gap-1.5 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1.5 mt-2">
                            <span className="text-amber-600 text-sm shrink-0">📅</span>
                            <p className="text-xs text-amber-800 font-medium leading-snug">
                              On backorder — expected {new Date(itemPromisedDate).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </p>
                          </div>
                        )}
                        {!itemIsDirectShip && !itemPromisedDate && itemBackorderMsg && itemBackorderMsg.toLowerCase() !== 'in stock' && (
                          <div className="flex items-start gap-1.5 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1.5 mt-2">
                            <span className="text-amber-600 text-sm shrink-0">📅</span>
                            <p className="text-xs text-amber-800 font-medium leading-snug">{itemBackorderMsg}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Shipping Info */}
            <div className="bg-white rounded-xl border border-[#dce9ff] p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-[#004ac6] text-[20px]">
                  {order.usePickup ? 'store' : 'location_on'}
                </span>
                <h2 className="text-base font-bold text-[#0b1c30] font-['Plus_Jakarta_Sans']">
                  {order.usePickup ? 'Pickup Information' : 'Shipping Address'}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                <div className="bg-[#eff4ff] rounded-xl p-4">
                  {order.usePickup ? (
                    <>
                      <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-2">Pickup Location</p>
                      {(() => {
                        const pickupLoc = order.pickupLocation || order.pickup_location || 'Store Pickup';
                        if (pickupLoc.includes(' - ')) {
                          const [name, address] = pickupLoc.split(' - ');
                          return (
                            <>
                              <p className="font-bold text-[#0b1c30]">{name}</p>
                              <p className="text-[#434655] text-xs">{address}</p>
                            </>
                          );
                        }
                        return <p className="font-bold text-[#0b1c30]">{pickupLoc}</p>;
                      })()}
                      <p className="text-[#0b1c30] font-semibold mt-2">{shippingInfo.first_name} {shippingInfo.last_name}</p>
                      <div className="bg-[#dce9ff] p-2 rounded-lg mt-2">
                        <p className="text-xs text-[#004ac6] font-medium">
                          📍 We'll notify you via email when your order is ready for collection.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-2">Delivery Address</p>
                      <p className="font-bold text-[#0b1c30]">{shippingInfo.first_name} {shippingInfo.last_name}</p>
                      <p className="text-[#434655] text-xs mt-0.5">{shippingInfo.address}</p>
                      <p className="text-[#434655] text-xs">{shippingInfo.city}, {shippingInfo.state} {shippingInfo.postcode}</p>
                      <p className="text-[#434655] text-xs">{shippingInfo.country}</p>
                    </>
                  )}
                </div>
                <div className="space-y-3">
                  <div className="bg-[#eff4ff] rounded-xl p-4">
                    <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-2">Contact Information</p>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="material-symbols-outlined text-[14px] text-[#434655]">mail</span>
                        <span className="text-[#0b1c30]">{shippingInfo.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="material-symbols-outlined text-[14px] text-[#434655]">phone</span>
                        <span className="text-[#0b1c30]">{shippingInfo.phone}</span>
                      </div>
                    </div>
                  </div>
                  {(order.shippingMethod || order.shipping_method || order.usePickup) && (
                    <div className="bg-[#eff4ff] rounded-xl p-4">
                      <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-2">
                        {order.usePickup ? 'Fulfillment Method' : 'Shipping Method'}
                      </p>
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#0b1c30]">
                        <span className="material-symbols-outlined text-[16px] text-[#004ac6]">
                          {order.usePickup ? 'store' : 'local_shipping'}
                        </span>
                        <span className="capitalize">
                          {order.usePickup
                            ? 'Store Pickup'
                            : (order.shippingMethod || order.shipping_method) === 'quote'
                            ? 'Shipping Quote Sent Separately'
                            : (order.shippingMethod || order.shipping_method) === 'pickup'
                            ? 'Store Pickup'
                            : `${order.shippingMethod || order.shipping_method} Delivery`}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* Right 4 col — Order Summary */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-2xl border border-[#dce9ff] shadow-sm overflow-hidden sticky top-4">
              {/* Header */}
              <div className="px-5 py-4 bg-[#f8f9ff] border-b border-[#dce9ff] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#004ac6] text-[18px]">receipt_long</span>
                <h3 className="font-bold text-[#0b1c30] text-sm font-['Plus_Jakarta_Sans']">Order Summary</h3>
              </div>
              <div className="p-5 space-y-4">

                {/* Order ID */}
                <div className="bg-[#eff4ff] rounded-xl p-4 text-center">
                  <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-1">Order Number</p>
                  <p className="text-2xl font-mono font-black text-[#004ac6]">ORD-{order.id}</p>
                  {paymentMethod === 'bank-transfer' && (
                    <p className="text-[10px] text-amber-700 mt-1 font-bold">⚠️ Use as payment reference</p>
                  )}
                </div>

                {/* Financial breakdown */}
                <div className="bg-[#eff4ff] rounded-xl border border-[#dce9ff] p-4 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#434655]">Subtotal</span>
                    <span className="font-bold text-[#0b1c30]">${(order.subtotal || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#434655]">GST (10%)</span>
                    <span className="font-bold text-[#0b1c30]">${(order.tax_amount || order.gst || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#434655]">Shipping</span>
                    <span className="font-bold text-[#0b1c30]">
                      {(order.shippingMethod === 'quote' || order.shipping_method === 'quote')
                        ? <span className="text-amber-600">Quote Separately</span>
                        : (order.shippingMethod === 'pickup' || order.shipping_method === 'pickup' || order.usePickup)
                        ? <span className="text-[#006243]">FREE (Pickup)</span>
                        : ((order.shipping_amount || 0) > 0 || (order.shippingCost || 0) > 0)
                        ? `$${(order.shipping_amount || order.shippingCost || 0).toFixed(2)}`
                        : <span className="text-[#006243]">FREE</span>}
                    </span>
                  </div>
                  {(order.shippingMethod === 'quote' || order.shipping_method === 'quote') && (
                    <div className="bg-amber-50 p-2 rounded text-[10px] text-amber-800">
                      📦 Shipping quote to be provided within 24hrs
                    </div>
                  )}

                  {/* Voucher Discount */}
                  {(order.voucherCode || order.voucher_code || order.voucherDiscount > 0 || order.voucher_discount > 0) && (
                    <div className="flex justify-between text-xs">
                      <span className="text-[#434655]">
                        Voucher{' '}
                        {(order.voucherCode || order.voucher_code) && (
                          <span className="font-mono text-[#006243]">({order.voucherCode || order.voucher_code})</span>
                        )}
                      </span>
                      <span className="font-bold text-[#006243]">
                        -${(order.voucherDiscount || order.voucher_discount || 0).toFixed(2)}
                      </span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#dce9ff] flex justify-between items-baseline">
                    <span className="text-sm font-bold text-[#0b1c30]">Total AUD</span>
                    <span className="text-xl font-black text-[#004ac6]">
                      {(order.shippingMethod === 'quote' || order.shipping_method === 'quote')
                        ? <span className="text-sm font-normal text-amber-600">Quote Separately</span>
                        : `$${(order.total_amount || order.total || 0).toFixed(2)}`}
                    </span>
                  </div>
                </div>

                {/* Payment method */}
                <div className="flex items-center justify-between p-3 bg-[#f8f9ff] rounded-xl border border-[#dce9ff]">
                  <div>
                    <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-0.5">Payment Method</p>
                    <p className="text-sm font-bold text-[#0b1c30]">
                      {(order.payment_method || order.paymentMethod) === 'bank-transfer'
                        ? 'Bank Transfer'
                        : (order.payment_method || order.paymentMethod || 'N/A')}
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                    paymentMethod === 'bank-transfer'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-[#e6f4ee] text-[#006243]'
                  }`}>
                    {paymentMethod === 'bank-transfer'
                      ? 'AWAITING PAYMENT'
                      : (order.payment_status || order.paymentStatus || 'pending').toUpperCase()}
                  </span>
                </div>

                {/* Transaction ID */}
                {order.transaction_id && (
                  <div className="bg-[#eff4ff] rounded-xl p-3">
                    <p className="text-[10px] text-[#434655] uppercase tracking-wider mb-1">Transaction ID</p>
                    <p className="text-xs font-mono text-[#0b1c30] break-all">{order.transaction_id}</p>
                  </div>
                )}

                {/* Trust badges */}
                <div className="flex flex-wrap gap-2 justify-center pt-1">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-[#434655]">
                    <span className="material-symbols-outlined text-[13px] text-[#004ac6]">verified</span>ABN Verified
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-[#434655]">
                    <span className="material-symbols-outlined text-[13px] text-[#006243]">receipt_long</span>ATO Invoice
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-[#434655]">
                    <span className="material-symbols-outlined text-[13px] text-[#004ac6]">lock</span>PCI-DSS
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
