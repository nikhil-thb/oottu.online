'use client';

import Link from 'next/link';
import { useState } from 'react';
import { apiRequest } from '@/lib/client-api';

interface ReportRow {
  id: string;
  reason: string;
  details?: string | null;
  status: string;
  createdAt: string;
  listing: { id: string; slug: string; title: string; status: string };
}

export function AdminReportsTable({ initialReports }: { initialReports: ReportRow[] }) {
  const [reports, setReports] = useState(initialReports);

  const updateStatus = async (id: string, status: string) => {
    await apiRequest(`/admin/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-xs">
        <thead className="border-b border-border bg-surface-muted text-ink-subtle">
          <tr>
            <th className="p-3">Listing</th>
            <th className="p-3">Reason</th>
            <th className="p-3">Details</th>
            <th className="p-3">Status</th>
            <th className="p-3">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {reports.map((r) => (
            <tr key={r.id}>
              <td className="p-3">
                <Link href={`/listing/${r.listing.slug}`} className="font-medium text-brand hover:underline">
                  {r.listing.title}
                </Link>
              </td>
              <td className="p-3 text-ink">{r.reason}</td>
              <td className="p-3 text-ink-muted">{r.details || '—'}</td>
              <td className="p-3"><span className="badge bg-surface-muted">{r.status}</span></td>
              <td className="p-3 space-x-1.5">
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, 'RESOLVED')}
                  className="rounded bg-brand px-2 py-1 text-[11px] text-white"
                >
                  Resolve
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, 'DISMISSED')}
                  className="rounded border border-border-strong px-2 py-1 text-[11px]"
                >
                  Dismiss
                </button>
              </td>
            </tr>
          ))}
          {reports.length === 0 ? (
            <tr><td colSpan={5} className="p-6 text-center text-ink-muted">No reports submitted.</td></tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
