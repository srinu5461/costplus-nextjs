'use client'
// SEO Head Component - Dynamic meta tags for better Google ranking
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const defaultProductImage = 'https://costplus100.com.au/og-image.png';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  type?: string;
  canonical?: string;
  noindex?: boolean;
  schema?: any;
}

export function SEOHead({
  title = 'Cost Plus 100 — AU Wholesale & Dropship Hub | 150,000+ SKUs',
  description = "Australia's wholesale & dropship hub. 150,000+ SKUs across commercial kitchen, furniture, home living, bedding, outdoor & more. Nisbets • Dropshipzone • Commercial Direct. Trade prices for resellers & businesses.",
  keywords = 'wholesale australia, dropship australia, wholesale supplier australia, commercial kitchen equipment, furniture wholesale, dropshipzone reseller, nisbets australia, trade prices, reseller account, wholesale hub, cost plus 100',
  image = 'https://costplus100.com.au/og-image.png',
  type = 'website',
  canonical,
  noindex = false,
  schema,
}: SEOHeadProps) {
  const pathname = usePathname();
  const currentUrl = `https://costplus100.com.au${pathname}`;
  const canonicalUrl = canonical || currentUrl;

  useEffect(() => {
    document.title = title;

    // Remove existing favicon links
    const existingLinks = document.querySelectorAll('link[rel*="icon"], link[rel*="apple-touch-icon"], link[rel="manifest"]');
    existingLinks.forEach(link => link.remove());

    const generatePNGFavicon = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.fillStyle = '#2D3748';
      ctx.beginPath();
      ctx.arc(32, 32, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'white';
      ctx.font = 'bold 38px Arial, Helvetica, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('C+', 32, 35);
      return canvas.toDataURL('image/png');
    };

    const pngFaviconUrl = generatePNGFavicon();
    if (pngFaviconUrl) {
      const pngFavicon = document.createElement('link');
      pngFavicon.rel = 'icon';
      pngFavicon.type = 'image/png';
      pngFavicon.href = pngFaviconUrl;
      document.head.appendChild(pngFavicon);

      const shortcutIcon = document.createElement('link');
      shortcutIcon.rel = 'shortcut icon';
      shortcutIcon.href = pngFaviconUrl;
      document.head.appendChild(shortcutIcon);

      const appleTouchIcon = document.createElement('link');
      appleTouchIcon.rel = 'apple-touch-icon';
      appleTouchIcon.href = pngFaviconUrl;
      document.head.appendChild(appleTouchIcon);

      const favicon32 = document.createElement('link');
      favicon32.rel = 'icon';
      favicon32.type = 'image/png';
      favicon32.sizes = '32x32';
      favicon32.href = pngFaviconUrl;
      document.head.appendChild(favicon32);

      const favicon16 = document.createElement('link');
      favicon16.rel = 'icon';
      favicon16.type = 'image/png';
      favicon16.sizes = '16x16';
      favicon16.href = pngFaviconUrl;
      document.head.appendChild(favicon16);

      const manifestContent = {
        name: 'Cost Plus 100',
        short_name: 'CostPlus',
        description: 'Australia\'s trusted supplier for commercial kitchen equipment',
        start_url: '/',
        display: 'standalone',
        background_color: '#2563EB',
        theme_color: '#2563EB',
        icons: [{ src: pngFaviconUrl, sizes: '64x64', type: 'image/png' }],
      };
      const manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      manifestLink.href = `data:application/json,${encodeURIComponent(JSON.stringify(manifestContent))}`;
      document.head.appendChild(manifestLink);
    }

    let themeColor = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement;
    if (!themeColor) {
      themeColor = document.createElement('meta');
      themeColor.name = 'theme-color';
      themeColor.content = '#2D3748';
      document.head.appendChild(themeColor);
    }

    const updateMetaTag = (name: string, content: string, property?: boolean) => {
      const attr = property ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, name);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    // Truncate description to 160 chars for Google
    const truncatedDesc = description.length > 160
      ? description.substring(0, 157) + '...'
      : description;

    updateMetaTag('description', truncatedDesc);
    updateMetaTag('keywords', keywords);

    updateMetaTag('og:title', title, true);
    updateMetaTag('og:description', truncatedDesc, true);
    updateMetaTag('og:image', image || defaultProductImage, true);
    updateMetaTag('og:image:width', '1200', true);
    updateMetaTag('og:image:height', '630', true);
    updateMetaTag('og:url', currentUrl, true);
    updateMetaTag('og:type', type, true);
    updateMetaTag('og:site_name', 'Cost Plus 100', true);

    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', title);
    updateMetaTag('twitter:description', truncatedDesc);
    updateMetaTag('twitter:image', image || defaultProductImage);

    updateMetaTag('robots', noindex ? 'noindex, nofollow' : 'index, follow');

    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;

    if (schema) {
      let scriptTag = document.querySelector('#structured-data') as HTMLScriptElement;
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = 'structured-data';
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = JSON.stringify(schema);
    }
  }, [title, description, keywords, image, type, currentUrl, canonicalUrl, noindex, schema]);

  return null;
}

export function generateProductSchema(product: any) {
  const price = typeof product.price === 'number' ? product.price : parseFloat(String(product.price || 0));
  const inStock = product.inStock ?? product.in_stock ?? true;
  const isDirectShip = product.isDirectShip || false;

  const availability = inStock || isDirectShip
    ? 'https://schema.org/InStock'
    : 'https://schema.org/OutOfStock';

  const schema: any = {
    '@type': 'Product',
    name: product.name,
    description: product.description
      ? product.description.substring(0, 500)
      : `${product.name} — quality wholesale products. Buy online with Australia-wide delivery.`,
    image: product.image || defaultProductImage,
    sku: product.code || product.sku,
    mpn: product.code || product.sku,
    brand: {
      '@type': 'Brand',
      name: product.brand || 'CostPlus',
    },
    offers: {
      '@type': 'Offer',
      url: `https://costplus100.com.au/products/${product.id || product.code}`,
      priceCurrency: 'AUD',
      price: price.toFixed(2),
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      availability,
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'Cost Plus 100',
        url: 'https://costplus100.com.au',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: '0',
          currency: 'AUD',
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: 1,
            maxValue: 3,
            unitCode: 'DAY',
          },
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: 2,
            maxValue: 7,
            unitCode: 'DAY',
          },
        },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'AU',
        },
      },
    },
  };

  if (product.category) {
    schema.category = product.category;
  }

  return schema;
}

export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `https://costplus100.com.au${item.url}`,
    })),
  };
}

export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Cost Plus 100',
    legalName: 'COSTPLUS100 PTY LTD',
    url: 'https://costplus100.com.au',
    logo: 'https://costplus100.com.au/logo.png',
    description: "Australia's wholesale & dropship hub. 150,000+ SKUs. Nisbets • Dropshipzone • Commercial Direct.",
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Eastern Creek',
      addressLocality: 'Eastern Creek',
      addressRegion: 'NSW',
      postalCode: '2766',
      addressCountry: 'AU',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+61-8-6165-8444',
      email: 'admin@costplus100.com.au',
      contactType: 'customer service',
      areaServed: 'AU',
      availableLanguage: 'English',
    },
    sameAs: [
      'https://www.facebook.com/costplus100',
      'https://www.linkedin.com/company/costplus100',
      'https://www.instagram.com/costplus100',
    ],
  };
}

export function generateLocalBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Cost Plus 100',
    image: 'https://costplus100.com.au/og-image.png',
    '@id': 'https://costplus100.com.au',
    url: 'https://costplus100.com.au',
    telephone: '+61-8-6165-8444',
    email: 'admin@costplus100.com.au',
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Eastern Creek',
      addressLocality: 'Eastern Creek',
      addressRegion: 'NSW',
      postalCode: '2766',
      addressCountry: 'AU',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: -33.7867,
      longitude: 150.8697,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '17:00',
      },
    ],
    areaServed: [
      { '@type': 'City', name: 'Sydney', '@id': 'https://en.wikipedia.org/wiki/Sydney' },
      { '@type': 'City', name: 'Melbourne', '@id': 'https://en.wikipedia.org/wiki/Melbourne' },
      { '@type': 'City', name: 'Brisbane', '@id': 'https://en.wikipedia.org/wiki/Brisbane' },
      { '@type': 'City', name: 'Perth', '@id': 'https://en.wikipedia.org/wiki/Perth' },
      { '@type': 'City', name: 'Adelaide', '@id': 'https://en.wikipedia.org/wiki/Adelaide' },
      { '@type': 'Country', name: 'Australia', '@id': 'https://en.wikipedia.org/wiki/Australia' },
    ],
    description: "Australia's wholesale & dropship hub. 150,000+ SKUs across commercial kitchen, furniture, home living, bedding, outdoor & more. Trade prices for resellers & businesses across Australia.",
  };
}
