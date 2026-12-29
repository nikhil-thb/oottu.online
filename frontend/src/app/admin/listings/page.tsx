import Link from 'next/link';
import { AdminListingsTable } from '@/components/AdminListingsTable';
import { serverFetch } from '@/lib/server-api';

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const qs = new URLSearchParams({ limit: '50' });
  if (sp.status) qs.set('status', sp.status);
  if (sp.q) qs.set('q', sp.q);

  const data = await serverFetch<{ items: never[]; total: number }>(
    `/admin/listings?${qs.toString()}`,
    { auth: true },
  );

  const statuses = ['', 'PENDING', 'PUBLISHED_UNVERIFIED', 'VERIFIED', 'EXPIRED', 'REJECTED', 'SUSPENDED'];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink">Manage Listings ({data?.total || 0})</h1>
        <div className="flex flex-wrap gap-1.5">
          {statuses.map((st) => (
            <Link
              key={st || 'all'}
              href={st ? `/admin/listings?status=${st}` : '/admin/listings'}
              className={`rounded border px-2.5 py-1 text-xs ${
                (sp.status || '') === st
                  ? 'border-brand bg-brand text-white'
                  : 'border-border bg-white text-ink-muted'
              }`}
            >
              {st || 'ALL'}
            </Link>
          ))}
        </div>
      </div>
      <AdminListingsTable initialItems={data?.items || []} />
    </div>
  );
}
