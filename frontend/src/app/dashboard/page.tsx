import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getServerCurrentUser, serverFetch } from '@/lib/server-api';
import type { ListingItem, PaginatedResponse } from '@/types';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Contributor Dashboard', robots: { index: false } };

export default async function DashboardPage() {
  const user = await getServerCurrentUser();
  if (!user) redirect('/login?next=/dashboard');

  const mine = await serverFetch<PaginatedResponse<ListingItem>>('/listings/mine?limit=5', {
    auth: true,
  });

  const verifiedCount = (mine?.items || []).filter((i) => i.status === 'VERIFIED').length;
  const reconfirmCount = (mine?.items || []).filter((i) => i.needsReconfirmation).length;

  return (
    <div className="container-page max-w-5xl py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Welcome, {user.name}</h1>
          <p className="mt-1 text-sm text-ink-muted">Contributor Dashboard</p>
        </div>
        <Link href="/submit-listing" className="btn-primary">
          + Submit new listing
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs text-ink-subtle">My Listings</p>
          <p className="mt-1 text-2xl font-bold text-ink">{mine?.total || 0}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-ink-subtle">Verified</p>
          <p className="mt-1 text-2xl font-bold text-brand">{verifiedCount}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-ink-subtle">Need Reconfirmation</p>
          <p className="mt-1 text-2xl font-bold text-saffron">{reconfirmCount}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/dashboard/my-listings" className="btn-secondary">
          Manage my listings
        </Link>
        <Link href="/dashboard/profile" className="btn-secondary">
          Profile & account
        </Link>
        {user.role === 'ADMIN' ? (
          <Link href="/admin" className="btn-accent">
            Open Admin Dashboard
          </Link>
        ) : null}
      </div>
    </div>
  );
}
