export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  category: string;
  caption: string;
  dateLabel: string;
}

export interface PhotoStoryMeta {
  chapter: string;
  title: string;
  subtitle: string;
  description: string;
  quote: string;
  featuredPhotoId: string;
  featuredCoverSrc?: string;
  featuredCoverTitle?: string;
  photos: GalleryPhoto[];
}

export const PHOTO_STORY_DATA: PhotoStoryMeta = {
  chapter: 'MAGENTO & SHOPIFY SHOWCASE',
  title: 'BEYOND THE CODE – INSIDE MEETANSHI',
  subtitle: 'EXPLORE COMPANY MOMENTS',
  description:
    'Explore Meetanshi’s Magento 2 extensions, Hyvä storefronts, and Shopify apps built for modern eCommerce.',
  quote: 'Great eCommerce experiences are engineered with clean code, speed, and merchant-first design.',
  featuredPhotoId: 'frame-01',
  featuredCoverSrc: '/ecommerce/shopify-offer.jpg',
  featuredCoverTitle: 'Meetanshi Shopify & Magento Solutions',
  photos: [
    {
      id: 'frame-01',
      src: '/ecommerce/hyva-werra.png',
      title: 'Hyvä Theme Storefront',
      category: 'MAGENTO 2 · HYVÄ',
      caption: 'Ultra-fast Hyvä frontend architecture delivering top Core Web Vitals for Magento 2.',
      dateLabel: 'MAGENTO 2',
    },
    {
      id: 'frame-02',
      src: '/ecommerce/shopify-offer.jpg',
      title: 'Shopify App & Store Solutions',
      category: 'SHOPIFY APPS',
      caption: 'Custom Shopify themes, public apps, and conversion-focused storefront enhancements.',
      dateLabel: 'SHOPIFY',
    },
    {
      id: 'frame-03',
      src: '/ecommerce/shopify-store-1.jpg',
      title: 'Omnichannel Checkout & POS',
      category: 'SHOPIFY PLUS',
      caption: 'Seamless online and in-store checkout flows engineered for modern retail brands.',
      dateLabel: 'COMMERCE',
    },
    {
      id: 'frame-04',
      src: '/ecommerce/shopify-store-2.jpg',
      title: 'Storefront Analytics & CRO',
      category: 'SHOPIFY · GA4',
      caption: 'Real-time conversion tracking, funnel insights, and data-driven store optimization.',
      dateLabel: 'ANALYTICS',
    },
    {
      id: 'frame-05',
      src: '/ecommerce/magento-dev-1.jpg',
      title: 'Adobe Commerce & GA4',
      category: 'ADOBE COMMERCE',
      caption: 'Enterprise B2B & B2C telemetry, Consent Mode v2, and performance monitoring.',
      dateLabel: 'ENTERPRISE',
    },
    {
      id: 'frame-06',
      src: '/ecommerce/magento-dev-2.jpg',
      title: 'Collaborative Engineering',
      category: 'MAGENTO TEAM',
      caption: 'Dedicated Magento & Shopify specialists building upgrade-safe eCommerce modules.',
      dateLabel: 'ENGINEERING',
    },
    {
      id: 'frame-07',
      src: '/ecommerce/ecommerce-code.jpg',
      title: 'Custom Extension Architecture',
      category: 'CUSTOM DEV',
      caption: 'Clean, modular PHP, GraphQL, and React codebases built without core overrides.',
      dateLabel: 'ARCHITECTURE',
    },
    {
      id: 'frame-08',
      src: '/ecommerce/ecommerce-mobile.jpg',
      title: 'Mobile-First Shopping UX',
      category: 'MOBILE COMMERCE',
      caption: 'Responsive storefronts and WhatsApp/SMS engagement for mobile shoppers.',
      dateLabel: 'MOBILE UX',
    },
    {
      id: 'frame-09',
      src: '/ecommerce/ecommerce-analytics.jpg',
      title: 'SEO & Organic Growth',
      category: 'DIGITAL GROWTH',
      caption: 'Technical SEO, structured data, and AI-assisted catalog optimization.',
      dateLabel: 'GROWTH',
    },
    {
      id: 'frame-10',
      src: '/ecommerce/first-extension.jpg',
      title: 'Matrix Rates for Magento 2',
      category: 'MILESTONE',
      caption: 'Meetanshi’s very first Magento 2 shipping extension launched in 2017.',
      dateLabel: '2017',
    },
  ],
};
