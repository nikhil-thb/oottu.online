'use client';

import { FormEvent, useState } from 'react';
import { apiRequest } from '@/lib/client-api';

const REASONS = [
  { value: 'WRONG_TIME', label: 'Incorrect timing or days' },
  { value: 'WRONG_LOCATION', label: 'Wrong address or map pin' },
  { value: 'NO_LONGER_OPERATING', label: 'Service is closed / no longer operating' },
  { value: 'NOT_FREE', label: 'Food is not free' },
  { value: 'DUPLICATE', label: 'Duplicate listing' },
  { value: 'SPAM', label: 'Spam or misleading information' },
  { value: 'OTHER', label: 'Other issue' },
];

export function ReportListingForm({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('WRONG_TIME');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const res = await apiRequest<{ message: string }>(`/listings/${listingId}/reports`, {
        method: 'POST',
        body: JSON.stringify({ reason, details }),
      });
      setMessage(res.message);
      setDetails('');
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  if (message) {
    return (
      <p className="rounded-md border border-brand/30 bg-brand-light px-3 py-2 text-xs text-brand">
        {message}
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs font-medium text-ink-muted underline hover:text-ink"
      >
        Report inaccurate information
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-3 p-4">
      <h3 className="text-sm font-semibold text-ink">Report an issue with this listing</h3>
      <select
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="input-field"
      >
        {REASONS.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>
      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        rows={3}
        placeholder="Optional details to help moderators verify..."
        className="input-field"
      />
      {error ? <p className="text-xs text-red-700">{error}</p> : null}
      <div className="flex gap-2">
        <button type="submit" disabled={submitting} className="btn-primary !py-1.5 !text-xs">
          {submitting ? 'Submitting...' : 'Submit report'}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="btn-secondary !py-1.5 !text-xs"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
