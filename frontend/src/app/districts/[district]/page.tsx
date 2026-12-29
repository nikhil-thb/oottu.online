import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ListingCard } from '@/components/ListingCard';
import { getServerLocale, serverFetch } from '@/lib/server-api';
import { siteConfig } from '@/lib/site-config';
import type { CityItem, DistrictItem, ListingItem, PaginatedResponse, StateItem } from '@/types';

export const dynamic = 'force-dynamic';

type DistrictDetail = DistrictItem & {
  state: StateItem;
  cities: CityItem[];
  listingCount: number;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ district: string }>;
}): Promise<Metadata> {
  const { district: slug } = await params;
  const d = await serverFetch<DistrictDetail>(`/locations/districts/${slug}`, { revalidate: 180 });
  if (!d) return { title: 'District not found' };
  return {
    title: `Free Food in ${d.name}, ${d.state.name}`,
    description: `Annadanam, Langar, Bhandara and community food services in ${d.name} district, ${d.state.name}.`,
    alternates: { canonical: `${siteConfig.url}/districts/${d.slug}` },
    robots: { index: d.listingCount > 0, follow: true },
  };
}

export default async function DistrictPage({
  params,
}: {
  params: Promise<{ district: string }>;
}) {
  const { district: slug } = await params;
  const [{ t }, district, listings] = await Promise.all([
    getServerLocale(),
    serverFetch<DistrictDetail>(`/locations/districts/${slug}`, { revalidate: 180 }),
    serverFetch<PaginatedResponse<ListingItem>>(`/listings?district=${slug}&limit=24`, { revalidate: 60 }),
  ]);

  if (!district) notFound();

  return (
    <div className="container-page py-8">
      <nav className="mb-4 text-xs text-ink-subtle" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand">Home</Link>
        {' / '}
        <Link href={`/states/${district.state.slug}`} className="hover:text-brand">
          {district.state.name}
        </Link>
        {' / '}
        <span className="text-ink">{district.name}</span>
      </nav>

      <h1 className="text-2xl font-bold text-ink">
        Free Food in {district.name} District
      </h1>
      <p className="mt-1 text-sm text-ink-muted">{district.state.name}</p>

      {district.cities.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {district.cities.map((c) => (
            <Link
              key={c.id}
              href={`/cities/${c.slug}`}
              className="rounded-md border border-border bg-white px-3 py-1 text-sm hover:border-brand hover:text-brand"
            >
              {c.name}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="mt-8">
        {listings && listings.items.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.items.map((item) => (
              <ListingCard key={item.id} listing={item} labels={t.listing} />
            ))}
          </div>
        ) : (
          <div className="card p-6 text-center">
            <p className="text-sm font-medium text-ink">
              No active listings in {district.name} district yet.
            </p>
            <Link href="/submit-listing" className="btn-primary mt-3">
              Submit a Location
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
