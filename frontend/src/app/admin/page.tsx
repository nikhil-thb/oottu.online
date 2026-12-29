import Link from 'next/link';
import type { Metadata } from 'next';
import { formatShortDate, serverFetch } from '@/lib/server-api';

export const metadata: Metadata = { title: 'Admin Overview', robots: { index: false } };

interface OverviewResponse {
  metrics: {
    totalListings: number;
    pendingCount: number;
    verifiedCount: number;
    unverifiedCount: number;
    expiredCount: number;
    reconfirmationCount: number;
    openReports: number;
    totalUsers: number;
    totalMapClicks: number;
    totalViews: number;
  };
  recentAuditLogs: {
    id: string;
    action: string;
    entityType: string;
    createdAt: string;
    actor?: { name: string; email: string } | null;
  }[];
}

export default async function AdminOverviewPage() {
  const data = await serverFetch<OverviewResponse>('/admin/overview', { auth: true });
  const m = data?.metrics;

  const stats = [
    { label: 'Total Listings', value: m?.totalListings ?? 0, href: '/admin/listings' },
    { label: 'Pending Review', value: m?.pendingCount ?? 0, href: '/admin/listings?status=PENDING' },
    { label: 'Verified', value: m?.verifiedCount ?? 0, href: '/admin/listings?status=VERIFIED' },
    { label: 'Published (Unverified)', value: m?.unverifiedCount ?? 0, href: '/admin/listings?status=PUBLISHED_UNVERIFIED' },
    { label: 'Open Reports', value: m?.openReports ?? 0, href: '/admin/reports' },
    { label: 'Expired Listings', value: m?.expiredCount ?? 0, href: '/admin/listings?status=EXPIRED' },
    { label: 'Users', value: m?.totalUsers ?? 0, href: '/admin/users' },
    { label: 'Google Maps Clicks', value: m?.totalMapClicks ?? 0, href: '/admin/analytics' },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-ink">Admin Overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card p-4 hover:border-brand">
            <p className="text-xs text-ink-subtle">{s.label}</p>
            <p className="mt-1 text-2xl font-bold text-ink">{s.value}</p>
          </Link>
        ))}
      </div>

      <section className="card p-5">
        <h2 className="mb-3 text-base font-semibold text-ink">Recent Audit Logs</h2>
        {data && data.recentAuditLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-ink-subtle">
                <tr>
                  <th className="py-2 pr-3">Action</th>
                  <th className="py-2 pr-3">Entity</th>
                  <th className="py-2 pr-3">Actor</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.recentAuditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-3 font-medium text-ink">{log.action}</td>
                    <td className="py-2 pr-3 text-ink-muted">{log.entityType}</td>
                    <td className="py-2 pr-3 text-ink-muted">{log.actor?.name || 'System'}</td>
                    <td className="py-2 text-ink-subtle">{formatShortDate(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-ink-muted">No recent audit activity.</p>
        )}
      </section>
    </div>
  );
}
