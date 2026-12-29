import Link from 'next/link';
import type { Metadata } from 'next';
import { serverFetch } from '@/lib/server-api';
import { siteConfig } from '@/lib/site-config';
import type { StateItem } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Browse Free Food Across India by State',
  description: 'Browse Annadanam, Langar, Bhandara and community kitchens across all 28 Indian states and 8 union territories.',
  alternates: { canonical: `${siteConfig.url}/india` },
};

export default async function IndiaPage() {
  const states = (await serverFetch<StateItem[]>('/locations/states', { revalidate: 300 })) || [];
  const regularStates = states.filter((s) => !s.isUT);
  const uts = states.filter((s) => s.isUT);

  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold text-ink">Browse Free Food Across India</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Select a state or union territory to view districts, cities, and community meal listings.
      </p>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-ink">States ({regularStates.length})</h2>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {regularStates.map((st) => (
            <Link
              key={st.id}
              href={`/states/${st.slug}`}
              className="card flex items-center justify-between px-4 py-3 hover:border-brand"
            >
              <span className="text-sm font-medium text-ink">{st.name}</span>
              <span className="text-xs text-ink-subtle">
                {st.listingCount || 0} listing{st.listingCount === 1 ? '' : 's'}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-ink">Union Territories ({uts.length})</h2>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {uts.map((st) => (
            <Link
              key={st.id}
              href={`/states/${st.slug}`}
              className="card flex items-center justify-between px-4 py-3 hover:border-brand"
            >
              <span className="text-sm font-medium text-ink">{st.name}</span>
              <span className="text-xs text-ink-subtle">
                {st.listingCount || 0} listing{st.listingCount === 1 ? '' : 's'}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
