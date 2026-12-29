'use client';

import Link from 'next/link';
import { useState } from 'react';
import { apiRequest } from '@/lib/client-api';

interface AdminListingRow {
  id: string;
  slug: string;
  title: string;
  status: string;
  listingType: string;
  createdAt: string;
  category: { name: string };
  createdBy: { name: string; email: string };
  location: { locality: string; city: { name: string }; state: { name: string } };
  _count: { reports: number };
}

export function AdminListingsTable({ initialItems }: { initialItems: AdminListingRow[] }) {
  const [items, setItems] = useState(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const moderate = async (id: string, status: string) => {
    setBusyId(id);
    setMessage('');
    try {
      await apiRequest(`/admin/listings/${id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)));
      setMessage(`Listing status updated to ${status}.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Moderation failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-3">
      {message ? (
        <p className="rounded border border-brand/30 bg-brand-light px-3 py-2 text-xs text-brand">
          {message}
        </p>
      ) : null}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="border-b border-border bg-surface-muted text-ink-subtle">
            <tr>
              <th className="p-3">Listing</th>
              <th className="p-3">Location</th>
              <th className="p-3">Contributor</th>
              <th className="p-3">Status</th>
              <th className="p-3">Reports</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="p-3">
                  <Link href={`/listing/${item.slug}`} className="font-medium text-ink hover:text-brand">
                    {item.title}
                  </Link>
                  <div className="text-ink-subtle">{item.category.name} · {item.listingType}</div>
                </td>
                <td className="p-3 text-ink-muted">
                  {item.location.locality}, {item.location.city.name}
                  <div className="text-ink-subtle">{item.location.state.name}</div>
                </td>
                <td className="p-3 text-ink-muted">
                  {item.createdBy.name}
                  <div className="text-ink-subtle">{item.createdBy.email}</div>
                </td>
                <td className="p-3">
                  <span className="badge bg-surface-muted text-ink">{item.status}</span>
                </td>
                <td className="p-3 text-ink-muted">{item._count.reports}</td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => moderate(item.id, 'VERIFIED')}
                      className="rounded bg-brand px-2 py-1 text-[11px] font-medium text-white hover:bg-brand-hover"
                    >
                      Verify
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => moderate(item.id, 'PUBLISHED_UNVERIFIED')}
                      className="rounded border border-border-strong bg-white px-2 py-1 text-[11px] font-medium text-ink"
                    >
                      Publish
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => moderate(item.id, 'REJECTED')}
                      className="rounded border border-red-200 bg-white px-2 py-1 text-[11px] font-medium text-red-700"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => moderate(item.id, 'SUSPENDED')}
                      className="rounded border border-amber-200 bg-white px-2 py-1 text-[11px] font-medium text-amber-800"
                    >
                      Suspend
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-ink-muted">
                  No listings found for this filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
