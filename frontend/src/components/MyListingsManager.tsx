'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiRequest } from '@/lib/client-api';
import type { ListingItem } from '@/types';

export function MyListingsManager({ initialItems }: { initialItems: ListingItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const handleConfirm = async (id: string) => {
    setBusyId(id);
    setFeedback('');
    try {
      const res = await apiRequest<{ listing: ListingItem }>(`/listings/${id}/confirm`, {
        method: 'POST',
        body: JSON.stringify({ note: 'Confirmed by contributor' }),
      });
      setItems((prev) => prev.map((it) => (it.id === id ? res.listing : it)));
      setFeedback('Availability reconfirmed.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleComplete = async (id: string) => {
    setBusyId(id);
    setFeedback('');
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
    try {
      await apiRequest(`/listings/${id}/exceptions`, {
        method: 'POST',
        body: JSON.stringify({ exceptionDate: today, type: 'COMPLETED', note: 'Marked completed' }),
      });
      setFeedback('Marked completed for today.');
      router.refresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleExtend = async (id: string) => {
    const newDate = window.prompt('Enter new end date (YYYY-MM-DD):', '2027-12-31');
    if (!newDate) return;
    setBusyId(id);
    setFeedback('');
    try {
      const res = await apiRequest<{ listing: ListingItem }>(`/listings/${id}/extend`, {
        method: 'POST',
        body: JSON.stringify({ endDate: newDate }),
      });
      setItems((prev) => prev.map((it) => (it.id === id ? res.listing : it)));
      setFeedback('Schedule extended.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Could not extend schedule.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this listing? This will hide it from the public directory.')) return;
    setBusyId(id);
    setFeedback('');
    try {
      await apiRequest(`/listings/${id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((it) => it.id !== id));
      setFeedback('Listing deleted.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  if (items.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm font-medium text-ink">You have not submitted any listings yet.</p>
        <Link href="/submit-listing" className="btn-primary mt-4">
          Submit your first location
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {feedback ? (
        <p className="rounded border border-brand/30 bg-brand-light px-3 py-2 text-xs text-brand">
          {feedback}
        </p>
      ) : null}

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="badge bg-surface-muted text-ink-muted">{item.status}</span>
                {item.needsReconfirmation ? (
                  <span className="badge bg-saffron-light text-saffron">Needs reconfirmation</span>
                ) : null}
                <span className="text-xs text-ink-subtle">{item.category.name}</span>
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-ink">
                <Link href={`/listing/${item.slug}`} className="hover:text-brand">
                  {item.title}
                </Link>
              </h3>
              <p className="text-xs text-ink-muted">
                {item.location.locality}, {item.location.city.name} · {item.listingType}
              </p>
              {item.moderationReason ? (
                <p className="mt-1 text-xs text-saffron">Note: {item.moderationReason}</p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => handleConfirm(item.id)}
                className="btn-secondary !px-2.5 !py-1.5 !text-xs"
              >
                Reconfirm
              </button>
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => handleComplete(item.id)}
                className="btn-secondary !px-2.5 !py-1.5 !text-xs"
              >
                Mark completed
              </button>
              {item.listingType === 'RECURRING' ? (
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleExtend(item.id)}
                  className="btn-secondary !px-2.5 !py-1.5 !text-xs"
                >
                  Extend
                </button>
              ) : null}
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => handleDelete(item.id)}
                className="rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
