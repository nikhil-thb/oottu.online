import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { AdSlot } from '@/components/AdSlot';
import { ListingCard } from '@/components/ListingCard';
import { getServerLocale, serverFetch } from '@/lib/server-api';
import { siteConfig } from '@/lib/site-config';
import type { CityItem, DistrictItem, ListingItem, PaginatedResponse, StateItem } from '@/types';

export const dynamic = 'force-dynamic';

type CityDetail = CityItem & {
  state?: StateItem | null;
  district?: DistrictItem | null;
  listingCount: number;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: slug } = await params;
  const city = await serverFetch<CityDetail>(`/locations/cities/${slug}`, { revalidate: 180 });
  if (!city) return { title: 'City not found' };
  const statePart = city.state?.name ? `, ${city.state.name}` : ', India';
  return {
    title: `Free Food & Annadanam in ${city.name}${statePart}`,
    description: `Find free food, daily Annadanam, Langar, Bhandara and community meals in ${city.name}${statePart}.`,
    alternates: { canonical: `${siteConfig.url}/cities/${city.slug}` },
    robots: { index: city.listingCount > 0, follow: true },
  };
}

export default async function CityPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city: slug } = await params;
  const [{ t }, city, listings] = await Promise.all([
    getServerLocale(),
    serverFetch<CityDetail>(`/locations/cities/${slug}`, { revalidate: 180 }),
    serverFetch<PaginatedResponse<ListingItem>>(`/listings?city=${slug}&limit=24`, { revalidate: 60 }),
  ]);

  if (!city) notFound();

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.url },
    ...(city.state
      ? [{ '@type': 'ListItem', position: 2, name: city.state.name, item: `${siteConfig.url}/states/${city.state.slug}` }]
      : []),
    {
      '@type': 'ListItem',
      position: city.state ? 3 : 2,
      name: city.name,
      item: `${siteConfig.url}/cities/${city.slug}`,
    },
  ];

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems,
  };

  return (
    <div className="container-page py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <nav className="mb-4 text-xs text-ink-subtle" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand">Home</Link>
        {city.state ? (
          <>
            {' / '}
            <Link href={`/states/${city.state.slug}`} className="hover:text-brand">
              {city.state.name}
            </Link>
          </>
        ) : null}
        {city.district ? (
          <>
            {' / '}
            <Link href={`/districts/${city.district.slug}`} className="hover:text-brand">
              {city.district.name}
            </Link>
          </>
        ) : null}
        {' / '}
        <span className="text-ink">{city.name}</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Free Food in {city.name}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {city.listingCount} active listing{city.listingCount === 1 ? '' : 's'} in {city.name}
            {city.state?.name ? `, ${city.state.name}` : ''}.
          </p>
        </div>
        <Link href={`/search?city=${city.slug}&today=true`} className="btn-secondary">
          Available today in {city.name}
        </Link>
      </div>

      <AdSlot placement="city" />

      <div className="mt-6">
        {listings && listings.items.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.items.map((item) => (
              <ListingCard key={item.id} listing={item} labels={t.listing} />
            ))}
          </div>
        ) : (
          <div className="card p-8 text-center">
            <p className="text-base font-medium text-ink">
              No free food listings have been shared in {city.name} yet.
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              If you know a temple Annadanam, Gurudwara Langar, Bhandara or community kitchen in {city.name}, please add it.
            </p>
            <Link href="/submit-listing" className="btn-primary mt-4">
              Submit a Location
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
