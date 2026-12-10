'use client'
import Link from 'next/link'
import { useParams,  useRouter } from 'next/navigation';
import { categoryToSlug } from '@/utils/slugify';
import { useState, useMemo, useEffect } from 'react';
import { useCMS } from '@/context/CMSContext';
import type { CategoryNode } from '@/context/CMSContext';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  ShoppingCart,
  Heart,
  Share2,
  Truck,
  Shield,
  CheckCircle2,
  Star,
  Plus,
  Minus,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  MapPin,
  Award,
  RefreshCw,
  Zap,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
  AlertCircle,
  PackageCheck
} from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { buildCategoryTree } from '@/utils/categoryTree';
import { AgeRestrictionModal } from '@/components/AgeRestrictionModal';
import { SizeSelector } from '@/components/SizeSelector';
import { projectId, publicAnonKey } from '@/lib/supabase';
import { getProductBadge, getSpecialsForProduct } from '@/utils/bogoCalculator';
import { SEOHead, generateProductSchema, generateBreadcrumbSchema } from '@/components/SEOHead';
import { useProducts } from '@/hooks/useProducts';

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-d1fbc049`;

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
      >
        <span className="text-sm font-semibold text-slate-800">{question}</span>
        <ChevronDown className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-3 text-sm text-slate-600 leading-relaxed">{answer}</div>
      )}
    </div>
  );
}

export function ProductDetail() {
  const { slug } = useParams();
  const id = slug as string;

  // ✅ Get metadata from CMS — hook must be called unconditionally (React rules)
  const cms = useCMS();
  const data = cms.data;
  const refreshData = cms.refreshData;
  const cmsLoading = cms.loading;

  // ⚡ DIRECT PRODUCT API: Fetch single product for direct URLs (Google Ads, etc)
  const [apiProduct, setApiProduct] = useState<any>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // ⚡ DON'T load CDN JSON for single product pages (wasteful to load 13,781 products for 1 product)
  // Instead, we'll fetch this single product from API or use CMS products if already loaded

  // Use CMS products ONLY if they're already loaded (don't wait for them)
  const allProducts = data.products || [];

  // CDN products for related products (avoids OOM server fetch)
  const { data: cdnProducts, isLoading: cdnLoading } = useProducts();

  const loading = cmsLoading;

  // ⚡ Load cached product immediately for instant display on refresh
  const [cachedProduct, setCachedProduct] = useState(() => {
    try {
      const cached = localStorage.getItem(`product_${id}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        // Get current cache version from localStorage
        const currentVersion = localStorage.getItem('cms_cache_version') || '1';
        const cacheVersion = parsed.version || '1';

        // Use cache if version matches (no time expiration!)
        if (currentVersion === cacheVersion) {
          // ✅ VALIDATE: Check that cached product actually matches the requested ID
          const cachedProductId = parsed.product?.code || parsed.product?.productCode || parsed.product?.sku || parsed.product?.id;
          const idsMatch = cachedProductId === id;

          if (idsMatch) {
            console.log(`✅ [ProductDetail] Using cached product for ${id} (version: ${cacheVersion})`);
            return parsed.product;
          } else {
            console.warn(`⚠️ [ProductDetail] Initial cache ID mismatch! Requested ${id} but cache has ${cachedProductId}`);
          }
        } else {
          console.log(`⚠️ [ProductDetail] Cache version mismatch for ${id}, will load fresh`);
        }
      }
    } catch (error) {
      console.warn('[ProductDetail] Failed to load cached product:', error);
    }
    return null;
  });

  const { addToCart } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [sizePrice, setSizePrice] = useState<number | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [openSection, setOpenSection] = useState<string | null>('specs');
  const [showAgeRestrictionModal, setShowAgeRestrictionModal] = useState(false);
  const [pendingCartAction, setPendingCartAction] = useState<'add' | 'buy' | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [specialBadge, setSpecialBadge] = useState<{ text: string; color: string } | null>(null);
  const [activeSpecial, setActiveSpecial] = useState<any>(null);
  const [showImageZoom, setShowImageZoom] = useState(false);
  const [zoomImageIndex, setZoomImageIndex] = useState(0);
  const [isWishlist, setIsWishlist] = useState(false);

  // 📑 Tab System state
  const [activeTab, setActiveTab] = useState<'specs' | 'downloads' | 'logistics' | 'warranty' | 'reviews'>('specs');

  // Shipping calculator state
  const [shippingPostcode, setShippingPostcode] = useState('');
  const [shippingResult, setShippingResult] = useState<{ cost: number; requiresQuote: boolean; zone?: string; message?: string } | null>(null);
  const [shippingLoading, setShippingLoading] = useState(false);

  // Live reviews state
  const [liveReviews, setLiveReviews] = useState<any[]>([]);
  const [reviewSummary, setReviewSummary] = useState<any>(null);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' });
  const [reviewHover, setReviewHover] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // 🔍 Amazon-style Image Magnifier state & position calculation
  const [isHovered, setIsHovered] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - left) / width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - top) / height) * 100));
    setZoomPos({ x, y });
  };

  // 🎯 Promotional pricing from separate promotions API
  const [promotion, setPromotion] = useState<{ id: string; productId: string; promotionalPrice: number; active: boolean } | null>(null);

  // 🔥 FIX: Move customer state hooks BEFORE early return
  // Get customer from localStorage
  const [customerData, setCustomerData] = useState(() => {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem('customer');
    return stored ? JSON.parse(stored) : null;
  });

  // Refresh customer session data on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const refreshCustomerSession = async () => {
      const stored = localStorage.getItem('customer');
      if (!stored) return;

      try {
        const customer = JSON.parse(stored);
        if (!customer.email) return;

        // Fetch fresh customer data from server
        const response = await fetch(
          `${API_URL}/customers/by-email/${encodeURIComponent(customer.email)}`,
          {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
            },
          }
        );

        if (response.ok) {
          const freshData = await response.json();

          // Check if permissions have changed
          const costPriceChanged = customer.can_see_cost_price !== freshData.can_see_cost_price;
          const discountChanged = customer.discount_percentage !== freshData.discount_percentage;
          const permissionsChanged = costPriceChanged || discountChanged;

          if (permissionsChanged) {
            // Update localStorage with fresh data
            localStorage.setItem('customer', JSON.stringify(freshData));
            setCustomerData(freshData);

            // Force page refresh to show updated prices
            setTimeout(() => {
              window.location.reload();
            }, 500);
          }
        }
      } catch (error) {
        console.error('Error refreshing customer session:', error);
      }
    };

    refreshCustomerSession();
  }, []); // Run once on mount

  // ⚡ CRITICAL: Reset state when navigating between products
  useEffect(() => {
    console.log(`🔄 [ProductDetail] Route changed to product ${id}, resetting state...`);

    // Reset API state
    setApiProduct(null);
    setApiLoading(false);
    setApiError(null);

    // Load fresh cached product for this ID
    try {
      const cached = localStorage.getItem(`product_${id}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        const currentVersion = localStorage.getItem('cms_cache_version') || '1';
        const cacheVersion = parsed.version || '1';

        if (currentVersion === cacheVersion) {
          // ✅ VALIDATE: Check that cached product actually matches the requested ID
          const cachedProductId = parsed.product?.code || parsed.product?.productCode || parsed.product?.sku || parsed.product?.id;
          const idsMatch = cachedProductId === id;

          console.log(`🔍 [ProductDetail] Cache validation:`, {
            requestedId: id,
            cachedProductId,
            cachedProductName: parsed.product?.name,
            idsMatch
          });

          if (idsMatch) {
            console.log(`✅ [ProductDetail] Using cached product for ${id}`);
            setCachedProduct(parsed.product);
          } else {
            console.warn(`⚠️ [ProductDetail] Cache ID mismatch! Requested ${id} but cache has ${cachedProductId}, will load fresh`);
            setCachedProduct(null);
          }
        } else {
          console.log(`⚠️ [ProductDetail] Cache version mismatch for ${id}, will load fresh`);
          setCachedProduct(null);
        }
      } else {
        setCachedProduct(null);
      }
    } catch (error) {
      console.warn('[ProductDetail] Failed to load cached product:', error);
      setCachedProduct(null);
    }

    // Reset UI state
    setSelectedImage(0);
    setQuantity(1);
    setOpenSection('specs');
  }, [id]); // Re-run when id changes

  // ⚡ ALWAYS fetch single product from API when no product found
  // This is faster than loading 13,781 products from CDN just to show 1 product
  useEffect(() => {
    // Check if we already have the product from CMS data
    const productInCMS = allProducts.find(p =>
      p.id === id || p.code === id || p.productCode === id || p.sku === id
    );

    // Debug logging
    console.log(`🔍 [ProductDetail] Checking if should fetch from API:`, {
      id,
      productInCMS: !!productInCMS,
      cachedProduct: !!cachedProduct,
      apiLoading,
      apiProduct: !!apiProduct,
      allProductsCount: allProducts.length,
    });

    const shouldFetchFromAPI =
      id &&
      !productInCMS &&
      !cachedProduct &&
      !apiLoading &&
      !apiProduct;

    if (shouldFetchFromAPI) {
      console.log(`⚡ [Single Product API] Fetching product ${id} from database (faster than loading 13,781 products from CDN)`);
      setApiLoading(true);
      setApiError(null);

      // Add timeout to prevent hanging
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      fetch(`${API_URL}/product/${id}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        signal: controller.signal,
      })
        .then(res => {
          clearTimeout(timeoutId);
          if (!res.ok) {
            return res.json().then(data => {
              throw new Error(data.error || `Product not found: ${res.status}`);
            });
          }
          return res.json();
        })
        .then(product => {
          console.log(`✅ [Single Product API] Loaded ${product.name || product.code} from database (1 product in ~200ms vs 13,781 products in ~5s from CDN)`);
          setApiProduct(product);
          setApiLoading(false);
        })
        .catch(err => {
          clearTimeout(timeoutId);
          if (err.name === 'AbortError') {
            console.warn(`⚠️  [Single Product API] Request timed out`);
            setApiError('Request timed out');
          } else {
            console.warn(`⚠️  [Single Product API] Failed to fetch product:`, err);
            setApiError(err.message);
          }
          setApiLoading(false);
        });
    }
  }, [id, allProducts, cachedProduct, apiLoading, apiProduct]);

  // ⚡ FAST PATH: Try to find product in loaded data first
  let product = allProducts.find(p => p.id === id);

  // ✅ If not found by ID, try to find by code/productCode/SKU
  if (!product) {
    product = allProducts.find(p =>
      p.code === id ||
      p.productCode === id ||
      p.sku === id
    );
  }

  // ⚡ PRIORITY: API product (for direct URLs) > Products array > Cached
  // BUT: Validate that apiProduct actually matches the requested ID (prevent stale state during navigation)
  const apiProductMatches = apiProduct && (
    apiProduct.id === id ||
    apiProduct.code === id ||
    apiProduct.productCode === id ||
    apiProduct.sku === id
  );

  const finalProduct = apiProductMatches ? apiProduct : product;

  // Fire Meta Pixel ViewContent + Google view_item when product loads
  useEffect(() => {
    if (!finalProduct) return;
    if (typeof window !== 'undefined' && (window as any).fbq) {
      (window as any).fbq('track', 'ViewContent', {
        content_ids: [finalProduct.sku || finalProduct.code || finalProduct.id],
        content_name: finalProduct.name,
        content_type: 'product',
        value: finalProduct.price,
        currency: 'AUD',
      });
    }
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'view_item', {
        currency: 'AUD',
        value: finalProduct.price,
        items: [{
          item_id: finalProduct.sku || finalProduct.code || finalProduct.id,
          item_name: finalProduct.name,
          price: finalProduct.price,
          item_brand: finalProduct.brand,
          item_category: finalProduct.category,
        }],
      });
    }
  }, [finalProduct?.id]);

  // ⚡ Cache the product when loaded for instant display on next visit
  useEffect(() => {
    if (finalProduct && id) {
      try {
        // ✅ VALIDATE: Only cache if product actually matches the requested ID
        const productId = finalProduct.code || finalProduct.productCode || finalProduct.sku || finalProduct.id;
        const idsMatch = productId === id;

        console.log(`💾 [ProductDetail] Cache check:`, {
          requestedId: id,
          productId,
          productName: finalProduct.name,
          idsMatch,
          willCache: idsMatch
        });

        if (!idsMatch) {
          console.warn(`⚠️ [ProductDetail] NOT caching - product ID mismatch! Requested ${id} but got ${productId}`);
          return;
        }

        // Get current cache version
        const currentVersion = localStorage.getItem('cms_cache_version') || '1';

        localStorage.setItem(`product_${id}`, JSON.stringify({
          product: finalProduct,
          timestamp: Date.now(),
          version: currentVersion
        }));
        console.log(`✅ [ProductDetail] Cached product ${id} (${finalProduct.name})`);

        // Update cached product state if it was different
        if (cachedProduct?.id !== finalProduct.id) {
          setCachedProduct(finalProduct);
        }
      } catch (error) {
        console.warn('[ProductDetail] Failed to cache product:', error);
      }
    }
  }, [finalProduct, id]);

  // Refresh customer session on mount
  useEffect(() => {
    if (finalProduct) {
      // Product loaded - no logging needed
    }
  }, [finalProduct]);

  // Fetch special badge and special data for this product (works with cached product too)
  useEffect(() => {
    const fetchSpecialData = async () => {
      const productToCheck = finalProduct || cachedProduct;
      if (productToCheck) {
        const productCode = productToCheck.code || productToCheck.sku || '';
        const brand = productToCheck.brand;
        const categoryId = productToCheck.categoryId;

        if (productCode || brand || categoryId) {
          // Fetch badge
          const badge = await getProductBadge(productCode, brand, categoryId);
          setSpecialBadge(badge);

          // Fetch actual special data for pricing
          const specials = await getSpecialsForProduct(productCode, brand, categoryId);
          if (specials && specials.length > 0) {
            setActiveSpecial(specials[0]);
          } else {
            setActiveSpecial(null);
          }
        }
      }
    };

    fetchSpecialData();
  }, [finalProduct?.code, finalProduct?.sku, finalProduct?.brand, finalProduct?.categoryId, cachedProduct]);

  // Build category tree for path resolution
  const categoryTree = useMemo(() => {
    return buildCategoryTree(data.categoryTree);
  }, [data.categoryTree]);

  // Build category ID → full path mapping
  const categoryIdToPath = useMemo(() => {
    const map = new Map<string, string>();

    const buildCategoryMap = (nodes: CategoryNode[]) => {
      for (const node of nodes) {
        if (node.id) {
          map.set(node.id, node.fullPath);
        }
        if ((node as any).categoryId) {
          map.set((node as any).categoryId, node.fullPath);
        }
        if (node.children && node.children.length > 0) {
          buildCategoryMap(node.children);
        }
      }
    };

    buildCategoryMap(categoryTree);
    return map;
  }, [categoryTree]);

  // ⚡ Use cached product while fresh data loads, prefer API/fresh data if available
  // BUT: Validate that cachedProduct actually matches the requested ID (prevent stale cache during navigation)
  const cachedProductMatches = cachedProduct && (
    cachedProduct.id === id ||
    cachedProduct.code === id ||
    cachedProduct.productCode === id ||
    cachedProduct.sku === id
  );

  const displayProduct = finalProduct || (cachedProductMatches ? cachedProduct : null);

  // 🖼️ Product images - MUST BE BEFORE EARLY RETURNS
  const productImage = displayProduct?.image || 'https://via.placeholder.com/400x400?text=No+Image';
  const productImages = useMemo(() => {
    // Priority: images > galleryImages > allImages > main image
    if (displayProduct?.images && Array.isArray(displayProduct.images) && displayProduct.images.length > 0) {
      return displayProduct.images;
    }
    if (displayProduct?.galleryImages && Array.isArray(displayProduct.galleryImages) && displayProduct.galleryImages.length > 0) {
      return displayProduct.galleryImages;
    }
    if (displayProduct?.allImages && Array.isArray(displayProduct.allImages) && displayProduct.allImages.length > 0) {
      return displayProduct.allImages;
    }
    // Otherwise, use the main product image
    return [productImage];
  }, [displayProduct?.images, displayProduct?.galleryImages, displayProduct?.allImages, productImage]);

  // Track product view
  useEffect(() => {
    if (displayProduct) {
      import('../utils/track').then(({ track }) =>
        track('page_view_product', {
          page: `/products/${displayProduct.id}`,
          product_id: String(displayProduct.id),
          product_name: displayProduct.name || displayProduct.code,
          value: displayProduct.price,
        })
      );
    }
  }, [displayProduct?.id]);

  // ⚡ Log data source for debugging - MUST BE BEFORE EARLY RETURNS
  useEffect(() => {
    if (displayProduct) {
      const source = apiProduct
        ? 'Single Product API (1 product in ~200ms - faster than loading 13,781 from CDN)'
        : data.products && data.products.length > 0
          ? 'CMS Database (all products already loaded)'
          : 'Cached (localStorage)';

      console.log(`✅ [ProductDetail] Product loaded from: ${source}`);
      console.log(`ℹ️  Product: ${displayProduct.name || displayProduct.code}`);
    }
  }, [displayProduct, apiProduct, data.products]);

  // Live reviews fetch
  useEffect(() => {
    if (activeTab !== 'reviews' || !displayProduct?.id) return;
    setReviewsLoading(true);
    Promise.all([
      fetch(`${API_URL}/reviews/product/${displayProduct.id}`, { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }).then(r => r.json()),
      fetch(`${API_URL}/reviews/summary/${displayProduct.id}`, { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }).then(r => r.json()),
    ]).then(([reviewsData, summaryData]) => {
      if (reviewsData.success) setLiveReviews(reviewsData.reviews || []);
      if (summaryData.success) setReviewSummary(summaryData.summary);
    }).catch(console.error).finally(() => setReviewsLoading(false));
  }, [activeTab, displayProduct?.id]);

  const handleSubmitReview = async () => {
    if (!reviewForm.body.trim()) return;
    setSubmittingReview(true);
    try {
      await fetch(`${API_URL}/reviews/submit`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${publicAnonKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: displayProduct?.id,
          productName: displayProduct?.name,
          customerId: (customerData as any)?.id || null,
          customerName: (customerData as any)?.name || (customerData as any)?.email || 'Customer',
          rating: reviewForm.rating,
          title: reviewForm.title,
          body: reviewForm.body,
        }),
      });
      setReviewSubmitted(true);
      setReviewForm({ rating: 5, title: '', body: '' });
      // Refresh reviews after submit
      const reviewsData = await fetch(`${API_URL}/reviews/product/${displayProduct?.id}`, { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }).then(r => r.json());
      if (reviewsData.success) setLiveReviews(reviewsData.reviews || []);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingReview(false);
    }
  };

  // 🎯 Fetch promotional pricing for this product
  useEffect(() => {
    if (!displayProduct?.id) {
      setPromotion(null);
      return;
    }

    const fetchPromotion = async () => {
      try {
        const response = await fetch(
          `${API_URL}/promotions/product/${displayProduct.id}`,
          {
            headers: { 'Authorization': `Bearer ${publicAnonKey}` },
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data && data.active) {
            setPromotion(data);
          } else {
            setPromotion(null);
          }
        } else {
          setPromotion(null);
        }
      } catch (error) {
        console.debug('Promotion fetch failed:', error);
        setPromotion(null);
      }
    };

    fetchPromotion();
  }, [displayProduct?.id]);

  // Reset selected image index if it's out of bounds - MUST BE BEFORE EARLY RETURNS
  useEffect(() => {
    if (selectedImage >= productImages.length) {
      setSelectedImage(0);
    }
  }, [productImages.length, selectedImage]);

  // Related products: prefer CDN chunks; only fall back to CMS products when CDN is confirmed done loading
  const allProductsForRelated = cdnProducts && cdnProducts.length > 0
    ? cdnProducts
    : (!cdnLoading && allProducts.length > 0 ? allProducts : []);

  // Filter related products from the same category
  const relatedAccessoriesAndSpares = useMemo(() => {
    if (!displayProduct) {
      return [];
    }

    // Use allProductsForRelated (fetched specifically for related products)
    const productsToFilter = allProductsForRelated.length > 0 ? allProductsForRelated : allProducts;

    if (productsToFilter.length === 0) {
      return [];
    }

    const currentProductId = displayProduct.id;
    const currentProductCode = displayProduct.code;
    const currentProductSku = displayProduct.sku;
    const currentCategory = displayProduct.category || displayProduct.categoryName || (typeof displayProduct.categoryPath === 'string' ? displayProduct.categoryPath : '');
    const currentCategoryId = displayProduct.categoryId;
    const currentBrand = displayProduct.brand;

    // Normalize category strings to handle "Refrigeration & Ice Machines" vs "Refrigeration And Ice Machines"
    const normalizeCategory = (cat: any) => {
      if (!cat || typeof cat !== 'string') return '';
      return cat.toLowerCase().replace(/\s+/g, ' ').replace(/\s*&\s*/g, ' and ').trim();
    };

    const currentCatNormalized = normalizeCategory(currentCategory);

    // Filter for products from the same category, preferably same brand
    const sameCategoryProducts = productsToFilter
      .filter(p => {
        // Must not be the current product (check all ID fields)
        const isDifferent =
          p.id !== currentProductId &&
          p.code !== currentProductCode &&
          p.code !== currentProductId &&
          p.sku !== currentProductSku &&
          p.sku !== currentProductId;

        if (!isDifferent) return false;

        // Normalize product categories for comparison
        const productCategoryNormalized = normalizeCategory(p.category || '');
        const productCategoryNameNormalized = normalizeCategory(p.categoryName || '');
        const productCategoryPathNormalized = normalizeCategory(p.categoryPath || '');

        // Check if same category (with normalization to handle & vs and)
        const categoryNameMatch = currentCatNormalized && (
          productCategoryNormalized === currentCatNormalized ||
          productCategoryNameNormalized === currentCatNormalized ||
          productCategoryPathNormalized === currentCatNormalized ||
          productCategoryPathNormalized.includes(currentCatNormalized) ||
          currentCatNormalized.includes(productCategoryNormalized)
        );

        const categoryIdMatch = currentCategoryId && (p.categoryId === currentCategoryId);

        return categoryNameMatch || categoryIdMatch;
      });

    // Prioritize same brand within the same category
    const sameBrandProducts = sameCategoryProducts.filter(p => currentBrand && p.brand === currentBrand);

    // If we have same brand products, prioritize those, otherwise use all same category
    const productsToShow = sameBrandProducts.length > 0 ? sameBrandProducts : sameCategoryProducts;

    // Shuffle to get random products instead of always the same first 4
    const shuffled = [...productsToShow].sort(() => Math.random() - 0.5);
    const filtered = shuffled.slice(0, 4);

    return filtered;
  }, [displayProduct, allProductsForRelated, allProducts]); // Re-calculate when product loads or products list changes

  // Get accessories - ONLY from product's specific accessories field
  const accessories = useMemo(() => {
    if (!displayProduct?.accessories || displayProduct.accessories.length === 0) {
      return [];
    }
    const productsToFilter = allProductsForRelated.length > 0 ? allProductsForRelated : allProducts;
    if (productsToFilter.length === 0) {
      return [];
    }
    return productsToFilter.filter(p => displayProduct.accessories?.includes(p.id));
  }, [displayProduct, allProductsForRelated, allProducts]);

  // Effective per-unit price at current quantity, applying real multibuy tiers (matches Cart logic)
  // Must be before early returns to satisfy React hooks rules
  const effectiveUnitPrice = useMemo(() => {
    const dp = finalProduct || (cachedProductMatches ? cachedProduct : null);
    if (!dp) return 0;
    const opts = (dp as any)?.multiBuyOptions;
    const realOpts = Array.isArray(opts) ? opts.filter((o: any) => (o.quantity ?? o.minQty ?? 1) > 1) : [];
    const baseP = (dp as any).price || 0;
    if (realOpts.length === 0) return baseP;
    const sorted = realOpts.slice().sort((a: any, b: any) => (a.quantity ?? a.minQty ?? 1) - (b.quantity ?? b.minQty ?? 1));
    for (let i = sorted.length - 1; i >= 0; i--) {
      const minQ = sorted[i].quantity ?? sorted[i].minQty ?? 1;
      if (quantity >= minQ) return sorted[i].price ?? baseP;
    }
    return baseP;
  }, [finalProduct, cachedProduct, cachedProductMatches, quantity]);

  // ⚡ Show loading state if still loading and no cached version
  const isStillLoading = (loading || apiLoading) && !finalProduct && !cachedProduct;

  if (isStillLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-20">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-slate-200 rounded w-64"></div>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="aspect-square bg-slate-200 rounded-lg"></div>
            <div className="space-y-4">
              <div className="h-12 bg-slate-200 rounded w-3/4"></div>
              <div className="h-6 bg-slate-200 rounded w-1/4"></div>
              <div className="h-32 bg-slate-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ⚡ Show not found only if we're done loading AND no product found
  if (!displayProduct && !loading && !apiLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-20 text-center">
        <h1 className="text-3xl mb-4">Product Not Found</h1>
        <p className="text-muted-foreground mb-6">
          The product you're looking for (ID/Code: {id}) could not be found in our catalog.
        </p>
        <Link href="/products">
          <Button>
            <ArrowLeft className="mr-2 size-4" />
            Back to Products
          </Button>
        </Link>
      </div>
    );
  }

  const customer = customerData;

  // Check customer pricing level
  const canBuyAtCostPrice = customer?.can_see_cost_price || false;
  const customerDiscountPercentage = customer?.discount_percentage || 0;
  // Get the cost price (tradePrice from Uropa API is the supplier's selling price = our cost)
  const productCostPrice = displayProduct.tradePrice || displayProduct.baseCost || displayProduct.costPrice || 0;

  const hasPromotion = promotion !== null;
  const promotionalPrice = hasPromotion ? promotion.promotionalPrice : null;
  const promotionalSavings = hasPromotion ? (displayProduct.price - promotion.promotionalPrice) : null;
  const wasPrice = hasPromotion ? displayProduct.price : null;

  // Special discount pricing (from specials system - BOGO, percentage, etc.)
  let specialDiscountPrice = null;
  let specialDiscountSavings = null;
  let specialDiscountPercent = null;
  if (activeSpecial && !hasPromotion) {
    if (activeSpecial.type === 'percentage' && activeSpecial.discountValue) {
      specialDiscountPercent = activeSpecial.discountValue;
      specialDiscountPrice = displayProduct.price * (1 - activeSpecial.discountValue / 100);
      specialDiscountSavings = displayProduct.price - specialDiscountPrice;
    } else if (activeSpecial.type === 'fixed_amount' && activeSpecial.discountValue) {
      specialDiscountPrice = Math.max(0, displayProduct.price - activeSpecial.discountValue);
      specialDiscountSavings = activeSpecial.discountValue;
    }
  }

  // Base price - use size variant price if selected, otherwise use product price
  const basePrice = sizePrice !== null ? sizePrice : displayProduct.price;

  let displayPrice = basePrice;
  let actualSellingPrice = basePrice;
  let priceLabel = 'Price';
  let showCostPrice = false;

  // Priority: Promotional > Special Discount > Cost Price > VIP Discount > Regular
  if (hasPromotion) {
    displayPrice = sizePrice !== null ? sizePrice : promotionalPrice!;
    actualSellingPrice = sizePrice !== null ? sizePrice : promotionalPrice!;
    priceLabel = 'Promotional Price';
  } else if (specialDiscountPrice !== null) {
    displayPrice = sizePrice !== null ? sizePrice : specialDiscountPrice;
    actualSellingPrice = sizePrice !== null ? sizePrice : specialDiscountPrice;
    priceLabel = 'Special Price';
  } else if (canBuyAtCostPrice) {
    displayPrice = sizePrice !== null ? sizePrice : productCostPrice;
    actualSellingPrice = sizePrice !== null ? sizePrice : productCostPrice;
    priceLabel = 'Your Cost Price';
    showCostPrice = true;
  } else {
    displayPrice = basePrice;
    actualSellingPrice = basePrice;
    priceLabel = customerDiscountPercentage > 0 ? `Price (before ${customerDiscountPercentage}% discount)` : 'Price';
  }

  // Calculate discounted price if customer has discount (only when no promotion)
  const originalPrice = basePrice;
  const discountedPrice = !hasPromotion && customerDiscountPercentage > 0
    ? basePrice * (1 - customerDiscountPercentage / 100)
    : basePrice;


  const handleAddToCart = () => {
    // Check if product has size variants and no size is selected
    if (displayProduct.sizeVariants && displayProduct.sizeVariants.length > 0 && !selectedSize) {
      alert('Please select a size before adding to cart');
      return;
    }

    // Check if product is age restricted
    if (displayProduct.ageRestricted) {
      setPendingCartAction('add');
      setShowAgeRestrictionModal(true);
      return;
    }

    // Attach promotional price, size, and size price to product if they exist
    let productToAdd = { ...displayProduct };

    if (hasPromotion) {
      productToAdd.promotionalPrice = promotion.promotionalPrice;
    }

    if (selectedSize && sizePrice !== null) {
      productToAdd.selectedSize = selectedSize;
      productToAdd.price = sizePrice; // Override price with size-specific price
    }

    addToCart(productToAdd, quantity);
    // Show success feedback (could add a toast here)
  };

  const handleAddBundleToCart = () => {
    // Add main product
    handleAddToCart();
    // Add each accessory at qty 1
    const bundleAccs = (accessories.length > 0 ? accessories : relatedAccessoriesAndSpares).slice(0, 3);
    bundleAccs.forEach((acc: any) => {
      addToCart(acc, 1);
    });
  };

  const handleBuyNow = () => {
    // Check if product has size variants and no size is selected
    if (displayProduct.sizeVariants && displayProduct.sizeVariants.length > 0 && !selectedSize) {
      alert('Please select a size before proceeding');
      return;
    }

    // Check if product is age restricted
    if (displayProduct.ageRestricted) {
      setPendingCartAction('buy');
      setShowAgeRestrictionModal(true);
      return;
    }

    // Attach promotional price, size, and size price to product if they exist
    let productToAdd = { ...displayProduct };

    if (hasPromotion) {
      productToAdd.promotionalPrice = promotion.promotionalPrice;
    }

    if (selectedSize && sizePrice !== null) {
      productToAdd.selectedSize = selectedSize;
      productToAdd.price = sizePrice; // Override price with size-specific price
    }

    addToCart(productToAdd, quantity);
    router.push('/checkout');
  };

  const handleAgeRestrictionConfirm = () => {
    setShowAgeRestrictionModal(false);

    // Attach promotional price, size, and size price to product if they exist
    let productToAdd = { ...displayProduct };

    if (hasPromotion) {
      productToAdd.promotionalPrice = promotion.promotionalPrice;
    }

    if (selectedSize && sizePrice !== null) {
      productToAdd.selectedSize = selectedSize;
      productToAdd.price = sizePrice; // Override price with size-specific price
    }

    // Add to cart
    addToCart(productToAdd, quantity);

    // If buy now, navigate to checkout
    if (pendingCartAction === 'buy') {
      router.push('/checkout');
    }

    setPendingCartAction(null);
  };

  const handleAgeRestrictionClose = () => {
    setShowAgeRestrictionModal(false);
    setPendingCartAction(null);
  };

  const incrementQuantity = () => setQuantity(q => q + 1);
  const decrementQuantity = () => setQuantity(q => Math.max(1, q - 1));

  const handlePrevImage = () => {
    if (productImages.length > 0) {
      setSelectedImage((prev) => (prev === 0 ? productImages.length - 1 : prev - 1));
    }
  };

  const handleNextImage = () => {
    if (productImages.length > 0) {
      setSelectedImage((prev) => (prev === productImages.length - 1 ? 0 : prev + 1));
    }
  };

  // Handle size selection
  const handleSizeChange = (size: string, price: number) => {
    setSelectedSize(size);
    setSizePrice(price);
  };

  // Defensive checks for product properties
  const productName = displayProduct?.name || 'Unnamed Product';
  const productPrice = typeof displayProduct?.price === 'number' ? displayProduct.price : parseFloat(String(displayProduct?.price || 0).replace(/[^0-9.-]+/g, '')) || 0;

  // Multipack pricing tiers
  const hasMultiBuy = (displayProduct as any)?.hasMultiBuy === true;
  const productWasPrice = parseFloat(String((displayProduct as any)?.wasPrice || 0)) || null;
  const boxQty = parseInt(String((displayProduct as any)?.boxQuantity || 0)) || null;
  const markupPct = parseFloat(String((displayProduct as any)?.markupPercent || 15)) / 100;
  const multiBuyOptions: Array<{ minQty: number; price: number }> | null =
    (displayProduct as any)?.multiBuyOptions || null;

  const displayTiers = (() => {
    // Always use basePrice (sell price) not displayPrice (which can be overridden by promotions)
    const sellPrice = basePrice;
    const listPrice = productWasPrice || basePrice;
    // Only use multiBuyOptions when there are real qty breaks (qty > 1)
    // A single qty=1 tier is just the base cost price — skip it
    const realTiers = (multiBuyOptions || []).filter((t: any) =>
      ((t as any).quantity ?? (t as any).minQty ?? 1) > 1
    );
    if (hasMultiBuy && realTiers.length > 0) {
      const seen = new Map<number, number>();
      for (const t of realTiers) {
        const qty = (t as any).quantity ?? (t as any).minQty ?? 1;
        if (!seen.has(qty) || t.price < seen.get(qty)!) seen.set(qty, t.price);
      }
      return Array.from(seen.entries()).sort((a, b) => a[0] - b[0]).map(([minQty, costPrice]) => {
        // multiBuyOptions prices from Uropa are cost prices — apply markup
        const tierSellPrice = parseFloat((costPrice * (1 + markupPct)).toFixed(2));
        return {
          minQty, sellPrice: tierSellPrice, listPrice,
          perUnit: boxQty ? parseFloat((tierSellPrice / boxQty).toFixed(2)) : null,
          discount: listPrice > 0 ? Math.round(((listPrice - tierSellPrice) / listPrice) * 100) : null,
        };
      }).filter(tier => tier.sellPrice < sellPrice);
    }
    if (hasMultiBuy && productWasPrice && productWasPrice > sellPrice) {
      return [{
        minQty: 1, sellPrice, listPrice: productWasPrice,
        perUnit: boxQty ? parseFloat((sellPrice / boxQty).toFixed(2)) : null,
        discount: Math.round(((productWasPrice - sellPrice) / productWasPrice) * 100),
      }];
    }
    return [];
  })();
  const productCategory = displayProduct?.category || 'Uncategorized';
  const productDescription = displayProduct?.description;
  const productBrand = displayProduct?.brand;
  const uropaPromisedDate = displayProduct?.uropaPromisedDate || (displayProduct as any)?.uropa_promised_date || (displayProduct as any)?.promised_date || '';
  const backorderMessage = (displayProduct as any)?.uropaAvailabilityMessage || (displayProduct as any)?.backorderMessage || '';
  const uropaMessageEnum = (displayProduct as any)?.uropaMessageEnum || '';
  const uropaShipDirect = (displayProduct as any)?.uropaShipDirect || '';
  // AM_DIRECT = "Despatched By Supplier" — not warehouse stock, treat as out of stock
  const isDirectShip = uropaMessageEnum === 'AM_DIRECT' || uropaShipDirect === 'DIRECT';
  const backOrderAvailable = Boolean(
    uropaPromisedDate ||
    (uropaMessageEnum === 'AM_ON_BACKORDER' && backorderMessage.toLowerCase() !== 'in stock')
  );
  const promisedDateInFuture = uropaPromisedDate ? new Date(uropaPromisedDate) > new Date() : false;

  const rawInStock = displayProduct?.inStock ?? (displayProduct as any)?.in_stock ?? (displayProduct as any)?.is_in_stock;
  const stockQty = displayProduct?.stockQuantity ?? (displayProduct as any)?.stock_quantity ?? (displayProduct as any)?.stock ?? (displayProduct as any)?.qty;
  const isExplicitOutOfStock = (displayProduct as any)?.out_of_stock === true || (displayProduct as any)?.isOutOfStock === true || (displayProduct as any)?.status === 'OUT_OF_STOCK' || (displayProduct as any)?.availability === 'out of stock' || (displayProduct as any)?.availability === 'Out of Stock';

  let computedInStock = true;
  if (isExplicitOutOfStock) {
    computedInStock = false;
  } else if (rawInStock === false || rawInStock === 'false' || rawInStock === 0) {
    computedInStock = false;
  } else if (typeof stockQty === 'number' && stockQty <= 0) {
    computedInStock = false;
  } else if (rawInStock === true || rawInStock === 'true' || rawInStock === 1) {
    computedInStock = true;
  }

  const productInStock = (promisedDateInFuture || isDirectShip) ? false : computedInStock;
  const productRating = displayProduct?.rating || 4.7;
  const productBrandLogo = displayProduct?.brandLogo || displayProduct?.brandLogoUrl;
  const productCode = displayProduct?.code || displayProduct?.sku || '';

  // Get full category path - try to resolve from category IDs first
  let fullCategoryPath = displayProduct?.wholePath || (displayProduct as any)?.categoryPath || productCategory;

  // If wholePath is not available, try to build it from category level IDs
  if (!displayProduct?.wholePath || displayProduct?.wholePath === productCategory) {
    const productCategoryIds = [
      (displayProduct as any).categoryLevel1Id,
      (displayProduct as any).categoryLevel2Id,
      (displayProduct as any).categoryLevel3Id,
      (displayProduct as any).categoryLevel4Id,
    ].filter(Boolean);

    // Try to find the full path for the deepest category level
    for (let i = productCategoryIds.length - 1; i >= 0; i--) {
      const categoryId = productCategoryIds[i];
      const resolvedPath = categoryIdToPath.get(categoryId);

      if (resolvedPath) {
        fullCategoryPath = resolvedPath;
        break;
      }
    }
  }

  const categorySegments = fullCategoryPath.split('>').map(s => s.trim()).filter(Boolean);

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* SEO Meta Tags and Structured Data */}
      {displayProduct && (() => {
        const productPrice = typeof displayProduct.price === 'number' ? displayProduct.price : parseFloat(String(displayProduct.price || 0));
        const seoDesc = [
          displayProduct.brand ? `${displayProduct.brand} ${displayProduct.name}` : displayProduct.name,
          displayProduct.code ? `(${displayProduct.code})` : '',
          '—',
          displayProduct.inStock ? 'In stock.' : 'Available to order.',
          `$${productPrice.toFixed(2)} ex GST.`,
          'Australia-wide delivery.',
        ].filter(Boolean).join(' ');
        return (
          <SEOHead
            title={`${displayProduct.name}${displayProduct.code ? ` ${displayProduct.code}` : ''} | CostPlus100`}
            description={seoDesc}
            keywords={`${displayProduct.name}, ${displayProduct.brand || ''}, ${displayProduct.code || ''}, ${fullCategoryPath.replace(/>/g, ',')}, commercial catering equipment australia, restaurant equipment`}
            image={productImages[0]}
            type="product"
            canonical={`https://costplus100.com.au/products/${id}`}
            schema={{
              '@context': 'https://schema.org',
              '@graph': [
                generateProductSchema(displayProduct),
                generateBreadcrumbSchema([
                  { name: 'Home', url: '/' },
                  ...categorySegments.map((segment, index) => ({
                    name: segment,
                    url: `/products/c/${categoryToSlug(categorySegments.slice(0, index + 1).join(' > '))}`
                  })),
                  { name: displayProduct.name, url: `/products/${id}` }
                ])
              ]
            }}
          />
        );
      })()}

      {/* ── 1. BREADCRUMB BAR ── */}
      <div className="bg-white border-b border-[#E2E8F0] py-2 pt-4">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between gap-4">
            {/* Left: breadcrumb nav */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap min-w-0">
              <Link href="/" className="hover:text-[#2563EB] transition-colors flex items-center gap-1 shrink-0">
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>home</span>
              </Link>
              <ChevronRight className="size-3 text-slate-300 shrink-0" />
              {categorySegments.map((segment, index) => (
                <div key={index} className="flex items-center gap-1.5 min-w-0">
                  <Link
                    href={`/products/c/${categoryToSlug(categorySegments.slice(0, index + 1).join(' > '))}`}
                    className="hover:text-[#2563EB] transition-colors font-medium truncate"
                  >
                    {segment}
                  </Link>
                  <ChevronRight className="size-3 text-slate-300 shrink-0" />
                </div>
              ))}
              <span className="text-[#2563EB] font-semibold truncate max-w-[180px] sm:max-w-xs">{productName}</span>
            </div>
            {/* Right: Verified Direct OEM Spec + SKU */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                <span className="material-symbols-outlined text-[#2563EB]" style={{ fontSize: 14 }}>verified</span>
                <span>Verified Direct OEM Spec</span>
              </div>
              {productCode && (
                <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded font-mono text-[11px] font-bold border border-slate-200">{productCode}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── 2. MAIN 12-COL LAYOUT ── */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* ── LEFT COLUMN: 7-col ── */}
          <div className="lg:col-span-7 space-y-4">

            {/* Live logistics pill */}
            <div className="flex items-center justify-between bg-[#F8FAFC] rounded-lg px-4 py-2.5 shadow-sm border border-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                </span>
                <span className="text-xs font-semibold text-slate-700">Nisbets AU Logistics • Badgally Rd, Campbelltown NSW</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {productInStock ? (
                  <span className="bg-green-100 text-green-700 text-[11px] font-bold px-2.5 py-1 rounded-full border border-green-200">In Stock</span>
                ) : (
                  <span className="bg-red-100 text-red-700 text-[11px] font-bold px-2.5 py-1 rounded-full border border-red-200">Out of Stock</span>
                )}
                <span className="hidden sm:block text-[11px] text-slate-500 font-medium">Ships {productInStock ? 'same day' : 'on restock'}</span>
              </div>
            </div>

            {/* Main image viewer */}
            <div
              className="relative rounded-xl overflow-hidden bg-white border border-[#E2E8F0] group cursor-zoom-in"
              style={{ aspectRatio: '4/3' }}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onMouseMove={handleMouseMove}
              onClick={() => { setZoomImageIndex(selectedImage); setShowImageZoom(true); }}
            >
              {/* Top-left status pills */}
              <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
                {!productInStock && !isDirectShip ? (
                  <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-200">Out of Stock</span>
                ) : isDirectShip ? (
                  <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-200">Supplier Direct</span>
                ) : (
                  <>
                    {/refrig|chiller|freezer|cold|fridge|ice|cool/i.test(displayProduct.category || displayProduct.categoryName || displayProduct.name || '') && (
                      <>
                        <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-200">Climate Class A</span>
                        <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-200">Eco R290</span>
                      </>
                    )}
                    <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">In Stock</span>
                  </>
                )}
              </div>

              {/* Top-right: special badge + wishlist */}
              <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-2">
                {specialBadge && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded pointer-events-none" style={{ backgroundColor: specialBadge.color, color: 'white' }}>{specialBadge.text}</span>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); setIsWishlist(w => !w); }}
                  className="pointer-events-auto w-8 h-8 bg-white/90 rounded-full flex items-center justify-center border border-[#E2E8F0] shadow-sm hover:bg-red-50 transition-colors"
                >
                  <Heart className={`size-4 ${isWishlist ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
                </button>
              </div>

              {/* Main image with magnifier */}
              <img
                src={productImages[selectedImage]}
                alt={productName}
                className="w-full h-full object-contain transition-transform duration-150 ease-out select-none p-4"
                style={{
                  transform: isHovered ? 'scale(2.5)' : 'scale(1)',
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`
                }}
              />

              {/* Hover to Inspect pill */}
              <div className="absolute bottom-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <span className="bg-slate-900/80 text-white text-[10px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm flex items-center gap-1">
                  <ZoomIn className="size-3" /> Hover to Inspect Detail
                </span>
              </div>
            </div>

            {/* Thumbnail strip (4 labelled thumbs) */}
            <div className="grid grid-cols-4 gap-2">
              {(['Front Exterior', 'GN Interior', 'Digital Controls', 'CAD Dimensions'] as const).map((label, idx) => {
                const imgSrc = productImages[idx < productImages.length ? idx : 0];
                return (
                  <button
                    key={label}
                    onClick={() => setSelectedImage(idx < productImages.length ? idx : 0)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all cursor-pointer ${
                      selectedImage === idx ? 'border-[#2563EB] bg-blue-50 shadow-sm' : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="w-full aspect-square rounded overflow-hidden bg-slate-50">
                      <img src={imgSrc} alt={label} className="w-full h-full object-contain" />
                    </div>
                    <span className="text-[9px] font-semibold text-slate-500 text-center leading-tight">{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Key highlights grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(() => {
                const specs = Array.isArray(displayProduct.specifications) ? displayProduct.specifications : [];
                const getSpec = (re: RegExp) => specs.find((s: any) => re.test(s.name || s.label || ''))?.value || null;
                const catName = displayProduct.category || displayProduct.categoryName || displayProduct.name || '';
                const isRefrig = /refrig|chiller|freezer|cold|fridge|ice|cool/i.test(catName);
                return [
                  isRefrig
                    ? { icon: 'thermostat', label: 'Operating Range', value: getSpec(/temp|range|operat/i) || '-2°C to +10°C' }
                    : { icon: 'straighten', label: 'Dimensions', value: getSpec(/dimen|size|lwh/i) || (displayProduct as any).dimensions || '—' },
                  { icon: 'inventory_2', label: 'Capacity / Volume', value: getSpec(/volume|capacity/i) || '—' },
                  { icon: 'bolt', label: 'Power Spec', value: getSpec(/power|watt|voltage|electric/i) || (displayProduct as any).power || '—' },
                  { icon: 'shield', label: 'Trade Warranty', value: (displayProduct as any).warranty || '1 Year' },
                ];
              })().map((tile) => (
                <div key={tile.label} className="flex flex-col gap-2 p-3 bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
                  <div className="w-8 h-8 bg-blue-50 rounded-md flex items-center justify-center">
                    <span className="material-symbols-outlined text-[#2563EB]" style={{ fontSize: 18 }}>{tile.icon}</span>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">{tile.label}</div>
                    <div className="text-xs font-bold text-slate-800 mt-0.5 leading-tight">{tile.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT COLUMN: 5-col ── */}
          <div className="lg:col-span-5 space-y-3">

            {/* Identity card */}
            <div className="bg-white rounded-xl shadow-sm border border-[#dce9ff] overflow-hidden">

              {/* Brand header strip */}
              <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[#eff4ff]">
                <div className="flex items-center gap-3">
                  {productBrandLogo ? (
                    <div className="h-10 w-24 bg-[#f8f9ff] border border-[#dce9ff] rounded-lg flex items-center justify-center overflow-hidden px-2 shrink-0">
                      <img
                        src={productBrandLogo}
                        alt={productBrand || 'Brand'}
                        className="max-h-7 max-w-full object-contain"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                          const sib = (e.currentTarget as HTMLImageElement).nextElementSibling as HTMLElement | null;
                          if (sib) sib.style.display = 'block';
                        }}
                      />
                      <span className="hidden text-[11px] font-bold text-[#0b1c30]">{productBrand}</span>
                    </div>
                  ) : (
                    <div className="h-10 px-3 bg-[#eff4ff] border border-[#dce9ff] rounded-lg flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-[#004ac6]">{productBrand || 'Trade Supplier'}</span>
                    </div>
                  )}
                  <div>
                    <p className="text-[10px] font-semibold text-[#434655] uppercase tracking-wider leading-none mb-0.5">Manufacturer</p>
                    <p className="text-sm font-bold text-[#0b1c30]">{productBrand || 'Trade Supplier'}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {productCode && (
                    <span className="text-[10px] text-[#434655] font-mono bg-[#f8f9ff] px-2 py-0.5 rounded border border-[#dce9ff]">
                      MPN: {productCode}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#006243] bg-[#e6f4ef] px-2 py-0.5 rounded-full border border-[#b2d8ca]">
                    <span className="material-symbols-outlined" style={{ fontSize: 11 }}>verified</span>
                    OEM Verified
                  </span>
                </div>
              </div>

              <div className="p-5">
                {/* h1 product name */}
                <h1 className="font-extrabold text-[#0b1c30] tracking-tight text-lg leading-snug mb-1 font-['Plus_Jakarta_Sans']">
                  {productName}
                  {displayProduct.ageRestricted && (
                    <span className="ml-2 text-[11px] font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded">18+ Only</span>
                  )}
                </h1>

                {/* Short description / teaser line */}
                {(displayProduct.shortDescription || displayProduct.short_description || displayProduct.teaser || displayProduct.subtitle) && (
                  <p className="text-sm text-[#434655] mb-2 leading-relaxed">
                    {displayProduct.shortDescription || displayProduct.short_description || displayProduct.teaser || displayProduct.subtitle}
                  </p>
                )}

                {/* Model + star rating row */}
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                  {productCode && <span className="text-xs text-[#434655]">Model: <span className="font-bold text-[#0b1c30]">{productCode}</span></span>}
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`size-3 ${i < Math.floor(productRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                    ))}
                    <span className="text-[11px] text-[#434655] ml-1">({reviewSummary?.totalReviews || liveReviews.length || 0})</span>
                  </div>
                </div>

                {/* Price box */}
                <div className="bg-[#f8f9ff] rounded-xl p-4 mb-3 border border-[#dce9ff]">
                  <div className="text-[10px] font-bold text-[#434655] uppercase tracking-widest mb-2">Wholesale Direct Ex GST</div>
                  <div className="flex items-baseline gap-2 flex-wrap mb-2">
                    <span className="font-['Plus_Jakarta_Sans'] text-[28px] font-black text-[#004ac6] tracking-tight leading-none">
                      ${displayPrice.toFixed(2)}
                    </span>
                    {hasPromotion && wasPrice && (
                      <>
                        <span className="text-sm text-[#434655] line-through">${wasPrice.toFixed(2)}</span>
                        <span className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">SAVE ${promotionalSavings!.toFixed(2)}</span>
                      </>
                    )}
                    {!hasPromotion && productWasPrice && productWasPrice > displayPrice && (
                      <span className="text-sm text-[#434655] line-through">${productWasPrice.toFixed(2)}</span>
                    )}
                  </div>
                  <div className="border-t border-[#dce9ff] pt-2 flex items-center justify-between">
                    <span className="text-[11px] text-[#434655]">Inc. GST: <span className="font-bold text-[#0b1c30]">${(displayPrice * 1.1 * quantity).toFixed(2)} AUD</span></span>
                    <span className="text-[10px] font-semibold text-[#006243] bg-[#e6f4ef] px-2 py-0.5 rounded-full">ATO Tax Invoice</span>
                  </div>
                </div>

                {/* ABN trade rate banner */}
                {canBuyAtCostPrice && productCostPrice > 0 ? (
                  <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 mb-3">
                    <span className="material-symbols-outlined text-amber-600" style={{ fontSize: 16 }}>verified_user</span>
                    <span className="text-xs font-bold text-amber-800">ABN Trade Rate: <span className="text-amber-900">${productCostPrice.toFixed(2)} Ex GST</span></span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-amber-600" style={{ fontSize: 16 }}>verified_user</span>
                      <span className="text-xs font-semibold text-amber-800">ABN Verified Trade Rate Available</span>
                    </div>
                    <button className="text-[11px] font-bold text-[#004ac6] hover:underline cursor-pointer shrink-0">Unlock ABN →</button>
                  </div>
                )}

              {/* Volume tier matrix — use real multiBuyOptions if available, else show base only */}
              {(() => {
                const opts = (displayProduct as any)?.multiBuyOptions;
                // Only use tiers with qty > 1 (qty=1 is just base price, not a real break)
                const realOpts = Array.isArray(opts)
                  ? opts.filter((o: any) => (o.quantity ?? o.minQty ?? 1) > 1)
                  : [];
                const sorted = realOpts.slice().sort((a: any, b: any) => (a.quantity ?? a.minQty ?? 1) - (b.quantity ?? b.minQty ?? 1));

                // Build tiers: always start with a Standard tier at base price if first real break > 1
                type TierRow = { label: string; range: string; minQty: number; maxQty: number; tierPrice: number; savePct: number; isActive: boolean };
                const tiers: TierRow[] = [];

                if (sorted.length > 0) {
                  const firstBreak = sorted[0].quantity ?? sorted[0].minQty ?? 2;
                  // Standard tier covers 1 to firstBreak-1
                  tiers.push({
                    label: 'Standard',
                    range: firstBreak > 2 ? `1–${firstBreak - 1} units` : '1 unit',
                    minQty: 1,
                    maxQty: firstBreak - 1,
                    tierPrice: displayPrice,
                    savePct: 0,
                    isActive: quantity < firstBreak,
                  });
                  sorted.forEach((o: any, i: number) => {
                    const minQ = o.quantity ?? o.minQty ?? 2;
                    const nextBreak = sorted[i + 1] ? (sorted[i + 1].quantity ?? sorted[i + 1].minQty ?? 1) : null;
                    const range = nextBreak ? `${minQ}–${nextBreak - 1} units` : `${minQ}+ units`;
                    const tierPrice = o.price ?? 0;
                    const savePct = displayPrice > tierPrice && displayPrice > 0
                      ? Math.round(((displayPrice - tierPrice) / displayPrice) * 100)
                      : 0;
                    const isActive = quantity >= minQ && (!nextBreak || quantity < nextBreak);
                    tiers.push({ label: `Tier ${i + 1}`, range, minQty: minQ, maxQty: nextBreak ? nextBreak - 1 : Infinity, tierPrice, savePct, isActive });
                  });
                } else {
                  tiers.push({ label: 'Standard', range: 'All quantities', minQty: 1, maxQty: Infinity, tierPrice: displayPrice, savePct: 0, isActive: true });
                }

                return (
                  <div className={`grid gap-2 mb-4 ${tiers.length === 1 ? 'grid-cols-1' : tiers.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                    {tiers.map((tier) => (
                      <button
                        key={tier.label}
                        onClick={() => setQuantity(tier.minQty)}
                        className={`flex flex-col items-center gap-1 p-2.5 rounded-lg border text-center cursor-pointer transition-all ${
                          tier.isActive ? 'border-[#2563EB] bg-blue-50 shadow-sm' : 'border-[#E2E8F0] bg-white hover:border-blue-300'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-slate-500">{tier.label}</span>
                        <span className="text-[11px] font-semibold text-slate-700">{tier.range}</span>
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${tier.savePct > 0 ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                          {tier.savePct > 0 ? `Save ${tier.savePct}%` : 'Standard'}
                        </span>
                        <span className="text-xs font-black text-[#2563EB]">${tier.tierPrice.toFixed(2)}</span>
                      </button>
                    ))}
                  </div>
                );
              })()}

              {/* Backorder notice */}
              {backOrderAvailable && (
                <div className="flex flex-col gap-1 py-2 px-3 bg-amber-50 border border-amber-200 rounded mb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-amber-600 shrink-0" />
                    <span className="text-xs font-bold text-amber-800">{backorderMessage}</span>
                  </div>
                  {uropaPromisedDate && (
                    <span className="text-[11px] text-amber-700 font-medium pl-6">
                      Expected: {new Date(uropaPromisedDate).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  )}
                </div>
              )}

              {/* Dispatched by Supplier warning */}
              {isDirectShip && (
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 mb-3">
                  <AlertCircle className="size-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800 font-medium leading-snug">
                    This item is dispatched directly by our supplier. Usually in stock — allow extra time for delivery.
                  </p>
                </div>
              )}

              {/* Qty selector + Add to Cart */}
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center border border-[#E2E8F0] rounded-lg bg-white h-11 shrink-0">
                  <button onClick={decrementQuantity} className="h-full px-3 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors rounded-l-lg font-bold cursor-pointer">−</button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-10 text-center text-sm font-bold text-slate-900 outline-none bg-transparent"
                  />
                  <button onClick={incrementQuantity} className="h-full px-3 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors rounded-r-lg font-bold cursor-pointer">+</button>
                </div>
                <button
                  onClick={handleAddToCart}
                  disabled={!productInStock && !backOrderAvailable && !isDirectShip}
                  className={`flex-1 h-11 font-extrabold text-sm rounded-lg flex items-center justify-center gap-2 transition-all ${
                    !productInStock && !backOrderAvailable && !isDirectShip
                      ? 'bg-[#004ac6] opacity-50 cursor-not-allowed text-white'
                      : 'bg-[#004ac6] hover:bg-[#003a9e] text-white cursor-pointer shadow-md'
                  }`}
                >
                  <ShoppingCart className="size-4" />
                  Add to Unified Cart — ${(effectiveUnitPrice * quantity).toFixed(2)} Ex
                </button>
              </div>

              {/* Secondary actions */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  onClick={handleBuyNow}
                  disabled={!productInStock && !backOrderAvailable && !isDirectShip}
                  className="h-9 bg-[#1E3A5F] hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>description</span>
                  Request Project Tender
                </button>
                <button
                  className="h-9 bg-white border border-[#E2E8F0] hover:border-slate-300 text-slate-700 font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  onClick={() => { if ((displayProduct as any).documents?.[0]?.url) window.open((displayProduct as any).documents[0].url, '_blank'); }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>print</span>
                  Generate Spec Sheet PO
                </button>
              </div>

              {/* Freight calculator */}
              <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#E2E8F0] mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Truck className="size-3.5 text-slate-500" />
                  <span className="text-xs font-bold text-slate-700">Freight Calculator</span>
                </div>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={shippingPostcode}
                    onChange={(e) => {
                      setShippingPostcode(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setShippingResult(null);
                    }}
                    placeholder="Postcode"
                    maxLength={4}
                    className="flex-1 border border-[#E2E8F0] rounded px-2.5 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#2563EB] bg-white"
                  />
                  <button
                    onClick={async () => {
                      if (shippingPostcode.length < 4) return;
                      setShippingLoading(true);
                      setShippingResult(null);
                      try {
                        const price = sizePrice ?? displayProduct?.price ?? 0;
                        const category = displayProduct?.category || displayProduct?.categoryName || '';
                        const res = await fetch(`${API_URL}/shipping/calculate`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${publicAnonKey}` },
                          body: JSON.stringify({
                            postcode: shippingPostcode,
                            cartTotal: price * quantity,
                            categories: [category],
                            cartItems: [{ name: displayProduct?.name, category, price, quantity }],
                          }),
                        });
                        const data = await res.json();
                        setShippingResult(data);
                      } catch {
                        setShippingResult({ cost: 0, requiresQuote: false, message: 'Unable to calculate. Please try again.' });
                      }
                      setShippingLoading(false);
                    }}
                    disabled={shippingPostcode.length < 4 || shippingLoading}
                    className="px-3 py-1.5 bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold rounded transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    {shippingLoading ? '...' : 'Quote'}
                  </button>
                </div>
                <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer mb-2 select-none">
                  <input type="checkbox" className="rounded" />
                  <span>Require tail-lift delivery</span>
                </label>
                {shippingResult && (
                  <div className={`text-xs font-semibold rounded px-2.5 py-2 mb-2 ${
                    shippingResult.requiresQuote ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : shippingResult.message ? 'bg-red-50 text-red-700 border border-red-200'
                    : shippingResult.cost === 0 ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-blue-50 text-blue-800 border border-blue-200'
                  }`}>
                    {shippingResult.requiresQuote ? 'Requires freight quote — contact us.'
                     : shippingResult.message ? shippingResult.message
                     : shippingResult.cost === 0 ? 'Free shipping to your postcode!'
                     : `Estimated freight: $${shippingResult.cost.toFixed(2)}`}
                    {shippingResult.zone && !shippingResult.requiresQuote && !shippingResult.message && (
                      <span className="ml-1 opacity-60">({shippingResult.zone})</span>
                    )}
                  </div>
                )}
                <div className="grid grid-cols-4 gap-1.5 text-center">
                  {[
                    { city: 'SYD', price: shippingResult?.cost ? `$${Math.round(shippingResult.cost * 0.9)}` : 'Metro' },
                    { city: 'MEL', price: shippingResult?.cost ? `$${Math.round(shippingResult.cost * 0.95)}` : 'Metro' },
                    { city: 'BNE', price: shippingResult?.cost ? `$${Math.round(shippingResult.cost * 1.05)}` : 'Quote' },
                    { city: 'PER', price: shippingResult?.cost ? `$${Math.round(shippingResult.cost * 1.3)}` : 'Quote' },
                  ].map(({ city, price }) => (
                    <div key={city} className="bg-white border border-[#E2E8F0] rounded py-1.5">
                      <div className="text-[10px] font-black text-slate-700">{city}</div>
                      <div className="text-[10px] font-semibold text-slate-500">{price}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trust row */}
              <div className="flex items-stretch divide-x divide-[#dce9ff] border border-[#dce9ff] rounded-xl overflow-hidden">
                {[
                  { icon: 'lock', label: 'Encrypted Trade Checkout', color: 'text-[#004ac6]' },
                  { icon: 'receipt_long', label: 'ATO Compliant GST Invoice', color: 'text-[#006243]' },
                  { icon: 'local_shipping', label: 'Linehaul Consignment Tracked', color: 'text-[#004ac6]' },
                ].map((item) => (
                  <div key={item.label} className="flex-1 flex flex-col items-center justify-center gap-1 py-2.5 px-1 bg-[#f8f9ff] text-center">
                    <span className={`material-symbols-outlined ${item.color}`} style={{ fontSize: 15 }}>{item.icon}</span>
                    <span className="text-[9px] font-semibold text-[#434655] leading-tight">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>{/* end p-5 */}
            </div>{/* end identity card */}
          </div>
        </div>

        {/* ── 3. TABBED SPECS SECTION ── */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-[#E2E8F0] overflow-hidden">
          {/* Tab nav */}
          <div className="flex items-center border-b border-[#E2E8F0] overflow-x-auto">
            {[
              { key: 'specs', label: 'Technical & Engineering Specs', show: true },
              { key: 'downloads', label: 'Downloads, Manuals & CAD', show: !!(displayProduct.documents && displayProduct.documents.length > 0) },
              { key: 'logistics', label: 'Tail-Lift & Access Requirements', show: /refrig|chiller|freezer|cold|fridge|ice|cool|oven|combi|warewash/i.test(displayProduct.category || displayProduct.categoryName || displayProduct.name || '') },
              { key: 'warranty', label: 'Warranty & National Service', show: !!(displayProduct as any).warranty || ['polar','atosa','apuro','thor','nisbets'].some(b => productBrand?.toLowerCase().includes(b)) },
            ].filter(t => t.show).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-5 py-3.5 text-xs font-bold whitespace-nowrap border-b-2 transition-all cursor-pointer shrink-0 ${
                  activeTab === tab.key
                    ? 'border-[#2563EB] text-[#2563EB] bg-blue-50/50'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab: Technical Specs */}
          {activeTab === 'specs' && (
            <div className="p-6">
              {(() => {
                const tableItems: Array<{ label: string; value: string }> = [
                  { label: 'Category', value: productCategory }
                ];
                if (productBrand) tableItems.push({ label: 'Brand', value: productBrand });
                if (productCode) tableItems.push({ label: 'SKU / Code', value: productCode });
                tableItems.push({ label: 'Stock Status', value: productInStock ? 'In Stock' : 'Out of Stock' });
                const bulletItems: string[] = [];

                if (displayProduct.specifications && Array.isArray(displayProduct.specifications)) {
                  displayProduct.specifications
                    .filter((spec: any) => {
                      const label = typeof spec === 'object' ? (spec.name || spec.label || spec.key) : '';
                      const labelStr = label ? String(label).toLowerCase() : '';
                      return !['clearance category', 'featured product', 'type', 'internal'].some(f => labelStr.includes(f));
                    })
                    .forEach((spec: any) => {
                      const label = typeof spec === 'object' ? (spec.name || spec.label || spec.key) : '';
                      const val = typeof spec === 'object' ? (spec.value || spec.val || spec.data) : String(spec);
                      const labelStr = String(label || '').toLowerCase().trim();
                      if (!labelStr || labelStr === 'data' || /^data\s*\d*$/.test(labelStr) || /^\d+$/.test(labelStr)) {
                        if (val && String(val).trim()) bulletItems.push(String(val).trim());
                      } else {
                        tableItems.push({ label: String(label), value: String(val) });
                      }
                    });
                } else if (displayProduct.specifications && typeof displayProduct.specifications === 'object') {
                  Object.entries(displayProduct.specifications).forEach(([k, v]) => {
                    tableItems.push({ label: String(k), value: String(v) });
                  });
                }

                return (
                  <div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8">
                      {tableItems.map((item, idx) => (
                        <div key={idx} className="flex items-center py-2.5 border-b border-[#E2E8F0]">
                          <span className="w-5/12 text-xs font-semibold text-slate-500 pr-3 shrink-0">{item.label}</span>
                          <span className="text-xs font-semibold text-slate-800">{item.value}</span>
                        </div>
                      ))}
                    </div>
                    {bulletItems.length > 0 && (
                      <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                        {bulletItems.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#2563EB] flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {productDescription && (
                      <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
                        <h4 className="text-sm font-bold text-slate-900 mb-3">Product Description</h4>
                        <div className="text-sm text-slate-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: productDescription }} />
                      </div>
                    )}
                    {displayProduct.faq && displayProduct.faq.length > 0 && (
                      <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
                        <h4 className="text-sm font-bold text-slate-900 mb-3">Frequently Asked Questions</h4>
                        <div className="divide-y divide-slate-100">
                          {displayProduct.faq.map((item: any, i: number) => (
                            <FAQItem key={i} question={item.q} answer={item.a} />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* Tab: Downloads */}
          {activeTab === 'downloads' && (
            <div className="p-6">
              {displayProduct.documents && displayProduct.documents.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {displayProduct.documents.map((doc: any, i: number) => {
                    const formatLabels: Record<string, string> = {
                      'MEDIA ZMANUAL': 'Spec PDF',
                      'PRODINFOSHEET': 'Installation Manual',
                      'ZDIAGRAM': 'BIM Revit',
                      'ZSPEC SHEET': '2D/3D CAD',
                    };
                    const label = formatLabels[doc.format] || doc.altText || doc.format || 'Document';
                    return (
                      <a key={i} href={doc.url} target="_blank" rel="noopener noreferrer"
                        className="flex flex-col items-center gap-3 p-4 rounded-lg border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-blue-50/50 transition-colors group text-center"
                      >
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                          <span className="material-symbols-outlined text-[#2563EB]" style={{ fontSize: 20 }}>picture_as_pdf</span>
                        </div>
                        <span className="text-xs font-bold text-slate-700 group-hover:text-[#2563EB] transition-colors">{label}</span>
                        <span className="text-[10px] text-slate-400">Click to download</span>
                      </a>
                    );
                  })}
                  {Array.from({ length: Math.max(0, 4 - (displayProduct.documents?.length || 0)) }).map((_, i) => {
                    const labels = ['Spec PDF', 'Installation Manual', 'BIM Revit', '2D/3D CAD'];
                    const idx = (displayProduct.documents?.length || 0) + i;
                    return (
                      <div key={`empty-${i}`} className="flex flex-col items-center gap-3 p-4 rounded-lg border border-dashed border-[#E2E8F0] text-center opacity-40">
                        <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center">
                          <span className="material-symbols-outlined text-slate-300" style={{ fontSize: 20 }}>picture_as_pdf</span>
                        </div>
                        <span className="text-xs font-semibold text-slate-400">{labels[idx] || 'Document'}</span>
                        <span className="text-[10px] text-slate-300">Not available</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {['Spec PDF', 'Installation Manual', 'BIM Revit', '2D/3D CAD'].map((label) => (
                    <div key={label} className="flex flex-col items-center gap-3 p-4 rounded-lg border border-dashed border-[#E2E8F0] text-center opacity-40">
                      <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center">
                        <span className="material-symbols-outlined text-slate-300" style={{ fontSize: 20 }}>picture_as_pdf</span>
                      </div>
                      <span className="text-xs font-semibold text-slate-400">{label}</span>
                      <span className="text-[10px] text-slate-300">Not available</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Logistics */}
          {activeTab === 'logistics' && (
            <div className="p-6">
              <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-5 flex items-start gap-3">
                <span className="material-symbols-outlined text-amber-600 mt-0.5" style={{ fontSize: 20 }}>warning</span>
                <p className="text-sm text-amber-800 font-medium">Verify your site access before booking delivery. Tail-lift vehicles require a minimum 3m clear height and 6m turning radius.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { icon: 'door_front', title: 'Doorway Clearance', desc: 'Minimum 820mm door width required. Measure door width and height before booking delivery.' },
                  { icon: 'local_shipping', title: 'Tail-Lift Delivery', desc: 'Standard tail-lift trucks are 14.5t GVM. Ensure access road can support this weight.' },
                  { icon: 'ac_unit', title: 'Refrigerant Rest', desc: 'Allow 4 hours upright rest after delivery before powering on to protect the compressor.' },
                ].map((item) => (
                  <div key={item.title} className="bg-white rounded-lg border border-[#E2E8F0] p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="material-symbols-outlined text-[#2563EB]" style={{ fontSize: 20 }}>{item.icon}</span>
                      <span className="text-sm font-bold text-slate-800">{item.title}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab: Warranty */}
          {activeTab === 'warranty' && (
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-3">Warranty Coverage</h3>
                  {(displayProduct as any).warranty ? (
                    <p className="text-sm text-slate-600 leading-relaxed">{(displayProduct as any).warranty}</p>
                  ) : (
                    <p className="text-sm text-slate-600 leading-relaxed">
                      This product is covered by the manufacturer's standard warranty. Contact us for specific warranty terms applicable to commercial use in Australia.
                    </p>
                  )}
                  {['polar', 'atosa', 'apuro', 'thor'].some(b => productBrand?.toLowerCase().includes(b)) && displayProduct.price >= 500 && (
                    <div className="mt-4 flex items-center gap-3 p-3 rounded-lg border border-green-200 bg-green-50">
                      <Shield className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-900">CostPlus100 Extended Warranty</p>
                        <p className="text-xs text-slate-700">3 Year Replacement Warranty included</p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] p-4">
                  <h3 className="text-sm font-bold text-slate-900 mb-3">National Service Network</h3>
                  <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                    Our authorised service technicians cover all major Australian cities. Same-day call-outs available in metro areas.
                  </p>
                  <a href="tel:1300226783" className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-sm rounded-lg transition-colors">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>phone</span>
                    Call 1300 226 783
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Reviews (accessible via keyboard/direct) */}
          {activeTab === 'reviews' && (
            <div className="p-6 space-y-8">
              {reviewsLoading ? (
                <div className="text-center py-12 text-slate-400">Loading reviews...</div>
              ) : (
                <>
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100/60 border border-slate-200/80 rounded-xl p-6">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                      <div className="md:col-span-4 flex items-center gap-4">
                        <div className="size-20 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center">
                          <span className="text-4xl font-black text-slate-900">
                            {reviewSummary ? Number(reviewSummary.averageRating || 0).toFixed(1) : '—'}
                          </span>
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Average Rating</div>
                          <div className="flex items-center gap-1 text-amber-400 mt-1">
                            {[1,2,3,4,5].map(i => (
                              <Star key={i} className={`size-4 ${i <= Math.round(reviewSummary?.averageRating || 0) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                            ))}
                          </div>
                          <div className="text-xs font-semibold text-slate-500 mt-1">
                            Based on <span className="text-slate-900 font-bold">{reviewSummary?.totalReviews || liveReviews.length} reviews</span>
                          </div>
                        </div>
                      </div>
                      <div className="md:col-span-4 space-y-2 text-xs font-semibold text-slate-600">
                        {[5,4,3,2,1].map(star => {
                          const count = reviewSummary?.distribution?.[star] || 0;
                          const total = reviewSummary?.totalReviews || 1;
                          const pct = Math.round((count / total) * 100);
                          return (
                            <div key={star} className="flex items-center gap-2">
                              <span className="w-14 shrink-0">{star} ★</span>
                              <div className="flex-1 h-2 bg-slate-200/80 rounded-full overflow-hidden">
                                <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }}></div>
                              </div>
                              <span className="w-9 text-right">{pct}%</span>
                            </div>
                          );
                        })}
                      </div>
                      <div className="md:col-span-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs text-center">
                        {customerData ? (
                          reviewSubmitted ? (
                            <p className="text-sm font-bold text-emerald-600">Thank you for your review!</p>
                          ) : (
                            <div className="space-y-3 text-left">
                              <p className="text-xs font-medium text-slate-600 text-center">
                                Reviewing as <span className="font-bold text-slate-900">{(customerData as any).name || (customerData as any).email}</span>
                              </p>
                              <div className="flex gap-1 justify-center">
                                {[1,2,3,4,5].map(i => (
                                  <Star key={i}
                                    className={`size-6 cursor-pointer transition-colors ${i <= (reviewHover || reviewForm.rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                    onMouseEnter={() => setReviewHover(i)}
                                    onMouseLeave={() => setReviewHover(0)}
                                    onClick={() => setReviewForm(f => ({ ...f, rating: i }))}
                                  />
                                ))}
                              </div>
                              <input className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs" placeholder="Review title (optional)" value={reviewForm.title} onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))} />
                              <textarea className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs min-h-[70px]" placeholder="Share your experience..." value={reviewForm.body} onChange={e => setReviewForm(f => ({ ...f, body: e.target.value }))} />
                              <Button onClick={handleSubmitReview} disabled={submittingReview || !reviewForm.body.trim()} className="w-full bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold text-xs py-2.5 rounded-xl cursor-pointer">
                                {submittingReview ? 'Submitting...' : 'Submit Review'}
                              </Button>
                            </div>
                          )
                        ) : (
                          <div>
                            <p className="text-xs font-extrabold text-slate-900 mb-1">Share your experience</p>
                            <p className="text-xs text-slate-500 font-medium mb-3">Login to write a review.</p>
                            <button onClick={() => router.push('/login')} className="w-full border-2 border-slate-900 bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-2 text-xs font-extrabold transition-all cursor-pointer">Login to Review</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900 mb-4">Customer Feedback <span className="text-xs font-bold text-slate-400 ml-1">({liveReviews.length})</span></h4>
                    {liveReviews.length === 0 ? (
                      <p className="text-sm text-slate-400 text-center py-8">No reviews yet. Be the first!</p>
                    ) : (
                      <div className="space-y-4">
                        {liveReviews.map((review: any) => (
                          <div key={review.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                            <div className="flex items-start justify-between gap-4 flex-wrap">
                              <div className="flex items-center gap-3">
                                <div className="size-10 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-600 font-bold text-sm shrink-0">
                                  {(review.customerName || 'A').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h5 className="text-sm font-extrabold text-slate-900">{review.customerName || 'Customer'}</h5>
                                    {review.verified && <span className="bg-emerald-50 text-emerald-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-200">✔ Verified</span>}
                                  </div>
                                  <div className="text-[11px] text-slate-400 font-medium mt-0.5">{new Date(review.createdAt).toLocaleDateString('en-AU')}</div>
                                </div>
                              </div>
                              <div className="flex items-center text-amber-400">
                                {[1,2,3,4,5].map(i => <Star key={i} className={`size-4 ${i <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />)}
                              </div>
                            </div>
                            {review.title && <p className="text-sm font-bold text-slate-800">{review.title}</p>}
                            <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">{review.body}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* ── 4. FREQUENTLY BOUGHT BUNDLE ── */}
        {(accessories.length > 0 || relatedAccessoriesAndSpares.length > 0) && (
          <div className="mt-8 bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-6">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
              <h2 className="text-base font-extrabold text-slate-900">Frequently Bought Station Bundle</h2>
              <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full border border-green-200">
                Bundle Instant Saving: ${(displayPrice * 0.05 * Math.min((accessories.length > 0 ? accessories : relatedAccessoriesAndSpares).slice(0, 3).length, 3)).toFixed(2)} Ex
              </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8">
                <div className="flex items-center gap-3 flex-wrap">
                  {/* Primary product */}
                  <div className="flex flex-col items-center gap-1 p-3 rounded-lg border-2 border-[#2563EB] bg-blue-50 min-w-[80px] text-center">
                    <img src={productImages[0]} alt={productName} className="w-14 h-14 object-contain" />
                    <span className="text-[10px] font-bold text-slate-700 leading-tight max-w-[80px] truncate">{productName}</span>
                    <span className="text-[11px] font-black text-[#2563EB]">${displayPrice.toFixed(2)}</span>
                  </div>
                  {/* Accessories/related */}
                  {(accessories.length > 0 ? accessories : relatedAccessoriesAndSpares).slice(0, 3).map((acc) => (
                    <div key={acc.id} className="flex items-center gap-3">
                      <span className="text-slate-300 font-black text-lg">+</span>
                      <div className="flex flex-col items-center gap-1 p-3 rounded-lg border border-[#E2E8F0] bg-white min-w-[80px] text-center">
                        <img src={acc.image || productImages[0]} alt={acc.name} className="w-14 h-14 object-contain" />
                        <span className="text-[10px] font-bold text-slate-700 leading-tight max-w-[80px] truncate">{acc.name}</span>
                        <span className="text-[11px] font-black text-[#2563EB]">${(acc.price || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-4 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] p-4 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-500 mb-1">Bundle Total Ex GST</div>
                  <div className="text-xl font-black text-[#2563EB]">
                    ${(displayPrice + (accessories.length > 0 ? accessories : relatedAccessoriesAndSpares).slice(0, 3).reduce((sum, p) => sum + (p.price || 0), 0)).toFixed(2)}
                  </div>
                </div>
                <button
                  onClick={handleAddBundleToCart}
                  disabled={!productInStock && !backOrderAvailable && !isDirectShip}
                  className="mt-3 w-full py-2.5 bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm rounded-lg transition-colors cursor-pointer"
                >
                  Add Bundle to Cart
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Related products */}
        {relatedAccessoriesAndSpares.length > 0 && (
          <div className="mt-8">
            <h2 className="text-lg font-bold mb-4 text-slate-900">
              {displayProduct?.category || displayProduct?.categoryName
                ? `More ${displayProduct.category || displayProduct.categoryName} Products`
                : 'Related Products'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedAccessoriesAndSpares.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Age Restriction Modal */}
      <AgeRestrictionModal
        isOpen={showAgeRestrictionModal}
        onClose={handleAgeRestrictionClose}
        onConfirm={handleAgeRestrictionConfirm}
        productName={productName}
      />

      {/* Image Zoom Lightbox */}
      {showImageZoom && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setShowImageZoom(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100/80 flex flex-col items-center justify-center animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowImageZoom(false)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 size-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 flex items-center justify-center cursor-pointer transition-all hover:scale-105 z-20 shadow-xs"
              aria-label="Close Lightbox"
            >
              <X className="size-5 stroke-[2.5]" />
            </button>
            <div className="w-full text-center mb-4 pr-8 pl-2">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 truncate max-w-lg mx-auto">{productName}</h3>
            </div>
            <div className="relative w-full h-[55vh] sm:h-[65vh] bg-[#F8FAFC] rounded-2xl p-4 sm:p-8 flex items-center justify-center overflow-hidden border border-slate-100">
              {productImages.length > 1 && (
                <button
                  onClick={(e) => { e.stopPropagation(); setZoomImageIndex((prev) => prev === 0 ? productImages.length - 1 : prev - 1); }}
                  className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-11 rounded-full bg-white/90 hover:bg-white border border-slate-200 shadow-md text-slate-800 flex items-center justify-center transition-all hover:scale-110 cursor-pointer z-10"
                  aria-label="Previous Image"
                >
                  <ChevronLeft className="size-6 stroke-[2.5]" />
                </button>
              )}
              <img
                src={productImages[zoomImageIndex]}
                alt={`${productName} - Image ${zoomImageIndex + 1}`}
                className="max-w-full max-h-full object-contain drop-shadow-sm select-none"
              />
              {productImages.length > 1 && (
                <button
                  onClick={(e) => { e.stopPropagation(); setZoomImageIndex((prev) => prev === productImages.length - 1 ? 0 : prev + 1); }}
                  className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 size-11 rounded-full bg-white/90 hover:bg-white border border-slate-200 shadow-md text-slate-800 flex items-center justify-center transition-all hover:scale-110 cursor-pointer z-10"
                  aria-label="Next Image"
                >
                  <ChevronRight className="size-6 stroke-[2.5]" />
                </button>
              )}
              {productImages.length > 1 && (
                <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 bg-slate-900/90 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-full shadow-md backdrop-blur-xs">
                  {zoomImageIndex + 1} / {productImages.length}
                </div>
              )}
            </div>
            {productImages.length > 1 && (
              <div className="flex items-center justify-center gap-2.5 mt-4 overflow-x-auto w-full p-1">
                {productImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setZoomImageIndex(idx)}
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden transition-all cursor-pointer p-1 bg-white shrink-0 ${
                      zoomImageIndex === idx
                        ? 'border-2 border-[#2563EB] shadow-sm ring-2 ring-[#2563EB]/20 scale-105'
                        : 'border border-slate-200 hover:border-slate-300 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}