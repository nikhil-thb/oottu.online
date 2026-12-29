import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { AdSlot } from '@/components/AdSlot';
import { GoogleMapsLink } from '@/components/GoogleMapsLink';
import { CheckCircleIcon, ClockIcon, MapPinIcon } from '@/components/Icons';
import { MapToggle } from '@/components/MapToggle';
import { ReportListingForm } from '@/components/ReportListingForm';
import { TokenClaimPanel } from '@/components/TokenClaimPanel';
import {
  formatFrequency,
  formatShortDate,
  formatTime12h,
  serverFetch,
} from '@/lib/server-api';
import { siteConfig } from '@/lib/site-config';
import type { ListingItem } from '@/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await serverFetch<ListingItem>(`/listings/${slug}`, { revalidate: 0 });
  if (!listing) return { title: 'Listing not found' };

  return {
    title: `${listing.title} — ${listing.location.city.name}`,
    description: `${listing.category.name} in ${listing.location.locality}, ${listing.location.city.name}, ${listing.location.state.name}. Check timings, verification status and Google Maps directions.`,
    alternates: { canonical: `${siteConfig.url}/listing/${listing.slug}` },
    openGraph: {
      title: listing.title,
      description: `Free food (${listing.category.name}) at ${listing.location.locality}, ${listing.location.city.name}.`,
    },
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = await serverFetch<ListingItem>(`/listings/${slug}`, { revalidate: 0 });
  if (!listing) notFound();

  const schedule = listing.schedules[0];

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.url },
      {
        '@type': 'ListItem',
        position: 2,
        name: listing.location.state.name,
        item: `${siteConfig.url}/states/${listing.location.state.slug}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: listing.location.city.name,
        item: `${siteConfig.url}/cities/${listing.location.city.slug}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: listing.title,
        item: `${siteConfig.url}/listing/${listing.slug}`,
      },
    ],
  };

  return (
    <div className="container-page max-w-4xl py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <nav className="mb-4 text-xs text-ink-subtle" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand">Home</Link>
        {' / '}
        <Link href={`/states/${listing.location.state.slug}`} className="hover:text-brand">
          {listing.location.state.name}
        </Link>
        {' / '}
        <Link href={`/cities/${listing.location.city.slug}`} className="hover:text-brand">
          {listing.location.city.name}
        </Link>
        {' / '}
        <span className="text-ink">{listing.title}</span>
      </nav>

      <article className="card p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge bg-surface-muted text-ink-muted">{listing.category.name}</span>
          {listing.isVerified ? (
            <span className="badge bg-emerald-50 text-emerald-800">
              <CheckCircleIcon className="h-3.5 w-3.5" />
              Verified
            </span>
          ) : (
            <span className="badge border border-border bg-white text-ink-subtle">
              Published — Unverified
            </span>
          )}
          {listing.availability.label === 'AVAILABLE_NOW' ? (
            <span className="badge bg-brand-light text-brand">Open now</span>
          ) : listing.availability.label === 'AVAILABLE_TODAY' ? (
            <span className="badge bg-brand-light text-brand">Available today</span>
          ) : listing.availability.label === 'EXPIRED' ? (
            <span className="badge bg-red-50 text-red-700">Expired</span>
          ) : null}
          {listing.needsReconfirmation ? (
            <span className="badge bg-saffron-light text-saffron">
              Needs reconfirmation
            </span>
          ) : null}
          <span className="badge border border-border text-ink-subtle uppercase">
            Lang: {listing.languageCode}
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-ink sm:text-3xl">{listing.title}</h1>
        {listing.organisation?.name ? (
          <p className="mt-1 text-sm font-medium text-ink-muted">
            Organised by {listing.organisation.name}
          </p>
        ) : null}

        {listing.status === 'EXPIRED' ? (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            This one-time food distribution event has ended and is no longer active.
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <ClockIcon className="h-4 w-4 text-brand" />
              Schedule (IST)
            </h2>
            {schedule ? (
              <dl className="space-y-1.5 text-sm text-ink-muted">
                <div>
                  <dt className="text-xs text-ink-subtle">Type</dt>
                  <dd className="font-medium text-ink">
                    {formatFrequency(schedule.frequency, schedule.daysOfWeek)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-subtle">Timing</dt>
                  <dd className="font-medium text-ink">
                    {formatTime12h(schedule.startTime)} – {formatTime12h(schedule.endTime)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-subtle">Dates</dt>
                  <dd>
                    {formatShortDate(schedule.startDate)}
                    {schedule.endDate ? ` to ${formatShortDate(schedule.endDate)}` : ' onwards'}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm text-ink-muted">Schedule not provided.</p>
            )}
          </div>

          <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <MapPinIcon className="h-4 w-4 text-brand" />
              Location
            </h2>
            <address className="text-sm not-italic text-ink-muted">
              <p className="font-medium text-ink">{listing.location.address}</p>
              <p className="mt-1">
                {listing.location.locality}, {listing.location.city.name}
                {listing.location.pinCode ? ` - ${listing.location.pinCode}` : ''}
              </p>
              <p>
                {listing.location.district.name} District, {listing.location.state.name}
              </p>
            </address>
            <GoogleMapsLink
              listingId={listing.id}
              url={listing.location.googleMapsUrl}
              label="Navigate with Google Maps"
              className="btn-primary w-full"
            />
          </div>
        </div>

        <div className="mt-5">
          <MapToggle
            latitude={listing.location.latitude}
            longitude={listing.location.longitude}
            title={listing.title}
          />
        </div>

        {listing.tokenSystem?.enabled ? (
          <TokenClaimPanel
            listingId={listing.id}
            listingTitle={listing.title}
            listingType={listing.listingType}
            availabilityLabel={listing.availability.label}
            initialTokenSystem={listing.tokenSystem}
          />
        ) : null}

        {listing.description ? (
          <section className="mt-6">
            <h2 className="text-base font-semibold text-ink">Details</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
              {listing.description}
            </p>
          </section>
        ) : null}

        {listing.instructions ? (
          <section className="mt-5 rounded-lg border border-border bg-saffron-light/40 p-4">
            <h2 className="text-sm font-semibold text-ink">Visitor Instructions</h2>
            <p className="mt-1 whitespace-pre-line text-sm text-ink-muted">
              {listing.instructions}
            </p>
          </section>
        ) : null}

        {listing.contactPhone || listing.website ? (
          <section className="mt-6 flex flex-wrap gap-6 text-sm">
            {listing.contactPhone ? (
              <div>
                <span className="block text-xs text-ink-subtle">Contact Phone</span>
                <a href={`tel:${listing.contactPhone}`} className="font-medium text-brand hover:underline">
                  {listing.contactPhone}
                </a>
              </div>
            ) : null}
            {listing.website ? (
              <div>
                <span className="block text-xs text-ink-subtle">Website</span>
                <a
                  href={listing.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand hover:underline"
                >
                  {listing.website}
                </a>
              </div>
            ) : null}
          </section>
        ) : null}

        {listing.images.length > 0 ? (
          <section className="mt-6">
            <h2 className="mb-3 text-base font-semibold text-ink">Photos</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {listing.images.map((img) => (
                <img
                  key={img.id}
                  src={img.url}
                  alt={img.altText || listing.title}
                  loading="lazy"
                  className="h-48 w-full rounded-lg border border-border object-cover"
                />
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-ink-subtle">
          <div>
            <span>Last updated: {formatShortDate(listing.updatedAt)}</span>
            {listing.lastConfirmedAt ? (
              <span className="ml-3">Last confirmed: {formatShortDate(listing.lastConfirmedAt)}</span>
            ) : null}
          </div>
          <div className="w-full sm:w-auto">
            <ReportListingForm listingId={listing.id} />
          </div>
        </div>
      </article>

      <AdSlot placement="listing" />
    </div>
  );
}
