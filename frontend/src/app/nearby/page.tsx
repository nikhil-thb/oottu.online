import Link from 'next/link';
import type { Metadata } from 'next';
import { ListingCard } from '@/components/ListingCard';
import { NearbyLocator } from '@/components/NearbyLocator';
import { getServerLocale, serverFetch } from '@/lib/server-api';
import type { ListingItem, PaginatedResponse } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Free Food Near Me',
  description: 'Discover free food, Annadanam, and Langar locations near your current coordinates.',
};

export default async function NearbyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const { t } = await getServerLocale();
  const hasCoords = Boolean(sp.lat && sp.lng);
  const radiusKm = Number(sp.radiusKm || 15);

  const results = hasCoords
    ? await serverFetch<PaginatedResponse<ListingItem>>(
        `/listings?lat=${encodeURIComponent(sp.lat!)}&lng=${encodeURIComponent(sp.lng!)}&radiusKm=${radiusKm}&sort=distance&limit=24`,
        { revalidate: 30 },
      )
    : null;

  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold text-ink">Free Food Near You</h1>
      <p className="mt-1 mb-5 text-sm text-ink-muted">
        Uses your device location only when you tap the button below. Coordinates are never saved.
      </p>

      <NearbyLocator defaultRadius={radiusKm} />

      <div className="mt-6">
        {!hasCoords ? (
          <div className="card p-6 text-sm text-ink-muted">
            Tap &ldquo;Find food near me&rdquo; above, or{' '}
            <Link href="/search" className="font-medium text-brand underline">
              search by city or PIN code
            </Link>
            .
          </div>
        ) : results && results.items.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.items.map((item) => (
              <ListingCard key={item.id} listing={item} labels={t.listing} />
            ))}
          </div>
        ) : (
          <div className="card p-8 text-center">
            <p className="text-base font-medium text-ink">
              No free food listings found within {radiusKm} km.
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Try increasing the radius above or{' '}
              <Link href="/submit-listing" className="font-medium text-brand underline">
                add a location you know
              </Link>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
