import { serverFetch } from '@/lib/server-api';

interface AnalyticsData {
  byCategory: { name: string; slug: string; count: number }[];
  topCities: { name: string; slug: string; state: string; count: number }[];
  dailySummaries: {
    summaryDate: string;
    activeListings: number;
    verifiedCount: number;
    openReports: number;
    totalMapClicks: number;
  }[];
}

export default async function AdminAnalyticsPage() {
  const data = await serverFetch<AnalyticsData>('/admin/analytics', { auth: true });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-ink">Platform Analytics</h1>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 text-base font-semibold text-ink">Active Listings by Category</h2>
          <ul className="space-y-2 text-sm">
            {(data?.byCategory || []).map((c) => (
              <li key={c.slug} className="flex justify-between border-b border-border pb-1.5 last:border-0">
                <span className="text-ink-muted">{c.name}</span>
                <span className="font-medium text-ink">{c.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5">
          <h2 className="mb-3 text-base font-semibold text-ink">Top Cities</h2>
          {data && data.topCities.length > 0 ? (
            <ul className="space-y-2 text-sm">
              {data.topCities.map((c) => (
                <li key={c.slug} className="flex justify-between border-b border-border pb-1.5 last:border-0">
                  <span className="text-ink-muted">{c.name}, {c.state}</span>
                  <span className="font-medium text-ink">{c.count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">No active listings recorded yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
