import Link from 'next/link';
import type { Metadata } from 'next';
import { ListingCard } from '@/components/ListingCard';
import { getServerLocale, getTodayIstDateStr, serverFetch } from '@/lib/server-api';
import { siteConfig } from '@/lib/site-config';
import type { ListingItem, PaginatedResponse } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Free Food Available Today in India',
  description:
    'Find Annadanam, Gurudwara Langar, Bhandara and free meals available today across India.',
  alternates: { canonical: `${siteConfig.url}/today` },
};

export default async function TodayPage() {
  const [{ t }, results] = await Promise.all([
    getServerLocale(),
    serverFetch<PaginatedResponse<ListingItem>>('/listings?today=true&limit=24', { revalidate: 30 }),
  ]);

  const todayDate = getTodayIstDateStr();

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            IST Date: {todayDate}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-ink">{t.sections.availableToday}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Active recurring services and one-time events scheduled for today.
          </p>
        </div>
        <Link href="/search" className="btn-secondary">
          Filter by city or category
        </Link>
      </div>

      {results && results.items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.items.map((item) => (
            <ListingCard key={item.id} listing={item} labels={t.listing} />
          ))}
        </div>
      ) : (
        <div className="card p-8 text-center">
          <p className="text-base font-medium text-ink">{t.empty.noListingsYet}</p>
          <p className="mt-1 text-sm text-ink-muted">{t.empty.shareFirst}</p>
          <Link href="/submit-listing" className="btn-primary mt-4">
            Submit a Location
          </Link>
        </div>
      )}
    </div>
  );
}
