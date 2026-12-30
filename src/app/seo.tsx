import type { Metadata } from 'next';
import { brand, seo, specs } from '@/content';

// Vercel supplies a bare hostname. Prefer an explicit canonical origin when set.
const host = process.env.SITE_URL?.trim() || process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
export const siteUrl = host ? new URL('/', /^https?:\/\//i.test(host) ? host : `https://${host}`) : undefined;
const { title, description, social } = seo;
const image = siteUrl ? new URL(social.src, siteUrl).href : undefined;
const images = image
  ? [{ url: image, width: social.width, height: social.height, alt: social.alt }]
  : undefined;

export const siteMetadata: Metadata = {
  title,
  description,
  metadataBase: siteUrl,
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
  openGraph: {
    type: 'website',
    title,
    description,
    siteName: brand.fullName,
    url: siteUrl,
    images,
  },
  twitter: {
    card: image ? 'summary_large_image' : 'summary',
    title,
    description,
    images,
  },
};

export function WatchSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url: siteUrl,
    image,
    inLanguage: 'en',
    about: {
      '@type': 'ProductModel',
      name: brand.model,
      category: brand.concept,
      brand: { '@type': 'Brand', name: brand.fullName },
      additionalProperty: specs.map(({ label, value, unit }) => ({
        '@type': 'PropertyValue',
        name: label,
        value,
        unitText: unit,
      })),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
    />
  );
}
