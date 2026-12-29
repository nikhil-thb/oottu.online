import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { MyListingsManager } from '@/components/MyListingsManager';
import { getServerCurrentUser, serverFetch } from '@/lib/server-api';
import type { ListingItem, PaginatedResponse } from '@/types';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My Listings', robots: { index: false } };

export default async function MyListingsPage() {
  const user = await getServerCurrentUser();
  if (!user) redirect('/login?next=/dashboard/my-listings');

  const data = await serverFetch<PaginatedResponse<ListingItem>>('/listings/mine?limit=50', {
    auth: true,
  });

  return (
    <div className="container-page max-w-5xl py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/dashboard" className="text-xs text-brand hover:underline">
            ← Dashboard
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-ink">My Submitted Listings</h1>
        </div>
        <Link href="/submit-listing" className="btn-primary">
          + Submit listing
        </Link>
      </div>
      <MyListingsManager initialItems={data?.items || []} />
    </div>
  );
}
