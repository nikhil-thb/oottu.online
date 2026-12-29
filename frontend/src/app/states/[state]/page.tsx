import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ListingCard } from '@/components/ListingCard';
import { getServerLocale, serverFetch } from '@/lib/server-api';
import { siteConfig } from '@/lib/site-config';
import type { CityItem, DistrictItem, ListingItem, PaginatedResponse, StateItem } from '@/types';

export const dynamic = 'force-dynamic';

type StateDetail = StateItem & {
  districts: DistrictItem[];
  cities: CityItem[];
  listingCount: number;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ state: string }>;
}): Promise<Metadata> {
  const { state: slug } = await params;
  const st = await serverFetch<StateDetail>(`/locations/states/${slug}`, { revalidate: 180 });
  if (!st) return { title: 'State not found' };
  return {
    title: `Free Food & Annadanam in ${st.name}`,
    description: `Find daily Annadanam, Langar, Bhandara and free meal distribution locations in ${st.name}, India.`,
    alternates: { canonical: `${siteConfig.url}/states/${st.slug}` },
    robots: { index: st.listingCount > 0, follow: true },
  };
}

export default async function StatePage({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  const { state: slug } = await params;
  const [{ t }, stateData, listings] = await Promise.all([
    getServerLocale(),
    serverFetch<StateDetail>(`/locations/states/${slug}`, { revalidate: 180 }),
    serverFetch<PaginatedResponse<ListingItem>>(`/listings?state=${slug}&limit=24`, { revalidate: 60 }),
  ]);

  if (!stateData) notFound();

  return (
    <div className="container-page py-8">
      <nav className="mb-4 text-xs text-ink-subtle" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand">Home</Link>
        {' / '}
        <Link href="/india" className="hover:text-brand">India</Link>
        {' / '}
        <span className="text-ink">{stateData.name}</span>
      </nav>

      <h1 className="text-2xl font-bold text-ink">Free Food in {stateData.name}</h1>
      <p className="mt-1 text-sm text-ink-muted">
        {stateData.listingCount} active free meal listing{stateData.listingCount === 1 ? '' : 's'} in {stateData.name}.
      </p>

      {stateData.cities.length > 0 ? (
        <section className="mt-6">
          <h2 className="mb-2.5 text-sm font-semibold uppercase tracking-wide text-ink-subtle">
            Cities
          </h2>
          <div className="flex flex-wrap gap-2">
            {stateData.cities.map((c) => (
              <Link
                key={c.id}
                href={`/cities/${c.slug}`}
                className="rounded-md border border-border bg-white px-3 py-1.5 text-sm text-ink hover:border-brand hover:text-brand"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {stateData.districts.length > 0 ? (
        <section className="mt-5">
          <h2 className="mb-2.5 text-sm font-semibold uppercase tracking-wide text-ink-subtle">
            Districts
          </h2>
          <div className="flex flex-wrap gap-2">
            {stateData.districts.map((d) => (
              <Link
                key={d.id}
                href={`/districts/${d.slug}`}
                className="rounded border border-border bg-surface-muted px-2.5 py-1 text-xs text-ink-muted hover:border-brand hover:text-brand"
              >
                {d.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-semibold text-ink">Listings in {stateData.name}</h2>
        {listings && listings.items.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.items.map((item) => (
              <ListingCard key={item.id} listing={item} labels={t.listing} />
            ))}
          </div>
        ) : (
          <div className="card p-6 text-center">
            <p className="text-sm font-medium text-ink">No listings in {stateData.name} yet.</p>
            <Link href="/submit-listing" className="btn-primary mt-3">
              Submit the first location
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
