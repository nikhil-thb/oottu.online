import Link from 'next/link';
import { CheckCircleIcon, ClockIcon, MapPinIcon } from './Icons';
import { GoogleMapsLink } from './GoogleMapsLink';
import { formatFrequency, formatShortDate, formatTime12h } from '@/lib/server-api';
import type { ListingItem } from '@/types';

interface ListingCardProps {
  listing: ListingItem;
  labels?: {
    viewDetails: string;
    openMaps: string;
    verified: string;
    unverified: string;
    expired: string;
    lastUpdated: string;
  };
}

export function ListingCard({ listing, labels }: ListingCardProps) {
  const schedule = listing.schedules[0];
  const availability = listing.availability;

  let statusBadgeClass = 'bg-surface-muted text-ink-muted';
  let statusText = 'Scheduled';
  if (availability.label === 'AVAILABLE_NOW') {
    statusBadgeClass = 'bg-brand text-white';
    statusText = 'Open now';
  } else if (availability.label === 'AVAILABLE_TODAY') {
    statusBadgeClass = 'bg-brand-light text-brand';
    statusText = 'Available today';
  } else if (availability.label === 'UPCOMING') {
    statusBadgeClass = 'bg-saffron-light text-saffron';
    statusText = 'Upcoming';
  } else if (availability.label === 'EXPIRED') {
    statusBadgeClass = 'bg-red-50 text-red-700';
    statusText = labels?.expired || 'Expired';
  }

  return (
    <article className="card flex h-full flex-col justify-between p-5 transition-colors hover:border-brand/40">
      <div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`badge ${statusBadgeClass}`}>{statusText}</span>
          {listing.isVerified ? (
            <span className="badge bg-emerald-50 text-emerald-800">
              <CheckCircleIcon className="h-3 w-3" />
              {labels?.verified || 'Verified'}
            </span>
          ) : (
            <span className="badge border border-border bg-white text-ink-subtle">
              {labels?.unverified || 'Unverified'}
            </span>
          )}
          {listing.tokenSystem?.enabled ? (
            <span
              className={`badge ${
                listing.tokenSystem.isExhausted
                  ? 'bg-red-50 text-red-700'
                  : 'bg-saffron-light text-saffron'
              }`}
            >
              {listing.tokenSystem.isExhausted
                ? 'Tokens finished'
                : `Limited · ${listing.tokenSystem.remainingTokens} left`}
            </span>
          ) : null}
        </div>

        <p className="mt-2.5 text-xs font-medium text-brand">{listing.category.name}</p>

        <h3 className="mt-1 text-base font-semibold leading-snug text-ink">
          <Link href={`/listing/${listing.slug}`} className="hover:text-brand hover:underline">
            {listing.title}
          </Link>
        </h3>

        {listing.organisation?.name ? (
          <p className="mt-0.5 text-xs text-ink-muted">{listing.organisation.name}</p>
        ) : null}

        <dl className="mt-3.5 space-y-2 text-sm text-ink-muted">
          <div className="flex items-start gap-2">
            <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" />
            <dd>
              <span className="text-ink">
                {listing.location.locality}, {listing.location.city.name}
              </span>
              {listing.distanceKm !== undefined ? (
                <span className="ml-1.5 rounded bg-brand-light px-1.5 py-0.5 text-xs font-semibold text-brand">
                  {listing.distanceKm} km away
                </span>
              ) : null}
            </dd>
          </div>
          {schedule ? (
            <div className="flex items-start gap-2">
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" />
              <dd>
                <span className="font-medium text-ink">
                  {formatTime12h(schedule.startTime)} – {formatTime12h(schedule.endTime)}
                </span>
                <span className="mx-1.5 text-ink-subtle">·</span>
                <span>{formatFrequency(schedule.frequency, schedule.daysOfWeek)}</span>
                {listing.listingType === 'ONE_TIME' ? (
                  <span className="block text-xs text-ink-subtle">
                    Date: {formatShortDate(schedule.startDate)}
                  </span>
                ) : null}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5">
        <span className="text-xs text-ink-subtle">
          {labels?.lastUpdated || 'Updated'} {formatShortDate(listing.updatedAt)}
        </span>
        <div className="flex items-center gap-2">
          <Link
            href={`/listing/${listing.slug}`}
            className="btn-secondary !px-3 !py-1.5 !text-xs"
          >
            {labels?.viewDetails || 'View details'}
          </Link>
          <GoogleMapsLink
            listingId={listing.id}
            url={listing.location.googleMapsUrl}
            label={labels?.openMaps || 'Directions'}
          />
        </div>
      </div>
    </article>
  );
}
