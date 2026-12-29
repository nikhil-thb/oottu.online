import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/site-config';
import { serverFetch } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

/**
 * Generates an XML sitemap containing ONLY static informational pages
 * and states/cities/listings that actually contain active published listings.
 * Avoids indexing thousands of empty SEO pages.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    '',
    '/search',
    '/today',
    '/nearby',
    '/india',
    '/about',
    '/how-it-works',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/listing-guidelines',
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${siteConfig.url}${p}`,
    changeFrequency: p === '' || p === '/today' ? 'daily' : 'weekly',
    priority: p === '' ? 1.0 : 0.7,
  }));

  const data = await serverFetch<{
    listings: { slug: string; updatedAt: string }[];
    states: { slug: string }[];
    cities: { slug: string }[];
  }>('/listings/sitemap-data', { revalidate: 300 });

  if (data) {
    for (const s of data.states) {
      entries.push({
        url: `${siteConfig.url}/states/${s.slug}`,
        changeFrequency: 'daily',
        priority: 0.75,
      });
    }
    for (const c of data.cities) {
      entries.push({
        url: `${siteConfig.url}/cities/${c.slug}`,
        changeFrequency: 'daily',
        priority: 0.8,
      });
    }
    for (const l of data.listings) {
      entries.push({
        url: `${siteConfig.url}/listing/${l.slug}`,
        lastModified: new Date(l.updatedAt),
        changeFrequency: 'weekly',
        priority: 0.9,
      });
    }
  }

  return entries;
}
