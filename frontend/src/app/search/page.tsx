import Link from 'next/link';
import type { Metadata } from 'next';
import { AdSlot } from '@/components/AdSlot';
import { ListingCard } from '@/components/ListingCard';
import { getServerLocale, serverFetch } from '@/lib/server-api';
import { siteConfig } from '@/lib/site-config';
import type { Category, ListingItem, PaginatedResponse, StateItem } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Search Free Food & Annadanam',
  description:
    'Search free meals, Annadanam, Langar, Bhandara and community kitchens across India by state, city, PIN code, category and date.',
  alternates: { canonical: `${siteConfig.url}/search` },
};

interface SearchPageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const sp = await searchParams;
  const { t } = await getServerLocale();

  const qs = new URLSearchParams();
  for (const key of [
    'q', 'state', 'district', 'city', 'locality', 'pinCode',
    'category', 'type', 'date', 'time', 'today', 'daily', 'verifiedOnly', 'sort', 'page',
  ]) {
    if (sp[key]) qs.set(key, sp[key]!);
  }
  if (!qs.has('limit')) qs.set('limit', '12');

  const [results, categories, states] = await Promise.all([
    serverFetch<PaginatedResponse<ListingItem>>(`/listings?${qs.toString()}`, { revalidate: 30 }),
    serverFetch<Category[]>('/categories', { revalidate: 300 }),
    serverFetch<StateItem[]>('/locations/states', { revalidate: 300 }),
  ]);

  const currentPage = results?.page || 1;
  const totalPages = results?.totalPages || 0;

  const pageUrl = (page: number) => {
    const next = new URLSearchParams(qs);
    next.set('page', String(page));
    next.delete('limit');
    return `/search?${next.toString()}`;
  };

  return (
    <div className="container-page py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink">Find Free Food Across India</h1>
        <p className="mt-1 text-sm text-ink-muted">
          No login required. Filter by location, category, date, or time (IST).
        </p>
      </div>

      {/* Filters Form (GET form = zero client JS required!) */}
      <form method="GET" action="/search" className="card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          name="q"
          defaultValue={sp.q || ''}
          placeholder="Search city, locality, temple..."
          className="input-field"
        />
        <select name="state" defaultValue={sp.state || ''} className="input-field">
          <option value="">All States & UTs</option>
          {(states || []).map((s) => (
            <option key={s.id} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>
        <select name="category" defaultValue={sp.category || ''} className="input-field">
          <option value="">All Categories</option>
          {(categories || []).map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          name="pinCode"
          defaultValue={sp.pinCode || ''}
          placeholder="PIN code (e.g. 682016)"
          className="input-field"
        />
        <input
          type="date"
          name="date"
          defaultValue={sp.date || ''}
          aria-label="Date"
          className="input-field"
        />
        <input
          type="time"
          name="time"
          defaultValue={sp.time || ''}
          aria-label="Time"
          className="input-field"
        />
        <select name="type" defaultValue={sp.type || ''} className="input-field">
          <option value="">Recurring & One-time</option>
          <option value="RECURRING">Recurring only</option>
          <option value="ONE_TIME">One-time events only</option>
        </select>
        <div className="flex items-center gap-2">
          <button type="submit" className="btn-primary flex-1">
            Apply filters
          </button>
          <Link href="/search" className="btn-secondary">
            Reset
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-ink-muted sm:col-span-2 lg:col-span-4">
          <label className="inline-flex items-center gap-1.5">
            <input type="checkbox" name="today" value="true" defaultChecked={sp.today === 'true'} />
            Available today
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input type="checkbox" name="daily" value="true" defaultChecked={sp.daily === 'true'} />
            Daily recurring
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              name="verifiedOnly"
              value="true"
              defaultChecked={sp.verifiedOnly === 'true'}
            />
            Verified only
          </label>
        </div>
      </form>

      <div className="mb-4 flex items-center justify-between text-sm text-ink-muted">
        <p>
          {results ? `${results.total} listing${results.total === 1 ? '' : 's'} found` : 'Loading...'}
        </p>
        <Link href="/nearby" className="font-medium text-brand hover:underline">
          Search near my location →
        </Link>
      </div>

      {results && results.items.length > 0 ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.items.map((item) => (
              <ListingCard key={item.id} listing={item} labels={t.listing} />
            ))}
          </div>

          <AdSlot placement="search" />

          {totalPages > 1 ? (
            <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
              {currentPage > 1 ? (
                <Link href={pageUrl(currentPage - 1)} className="btn-secondary !px-3 !py-1.5 !text-xs">
                  Previous
                </Link>
              ) : null}
              <span className="px-3 text-sm text-ink-muted">
                Page {currentPage} of {totalPages}
              </span>
              {currentPage < totalPages ? (
                <Link href={pageUrl(currentPage + 1)} className="btn-secondary !px-3 !py-1.5 !text-xs">
                  Next
                </Link>
              ) : null}
            </nav>
          ) : null}
        </>
      ) : (
        <div className="card p-8 text-center">
          <p className="text-base font-medium text-ink">{t.empty.noListingsYet}</p>
          <p className="mt-1 text-sm text-ink-muted">{t.empty.shareFirst}</p>
          <div className="mt-4 flex justify-center gap-3">
            <Link href="/search" className="btn-secondary">
              Clear filters
            </Link>
            <Link href="/submit-listing" className="btn-primary">
              Submit a Location
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
