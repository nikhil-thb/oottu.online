import type { Metadata } from 'next';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = { title: 'How It Works' };

export default function HowItWorksPage() {
  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="text-3xl font-bold text-ink">How {siteConfig.name} Works</h1>
      <div className="mt-6 space-y-4">
        <div className="card p-5">
          <h2 className="font-semibold text-ink">1. Discovering Free Food</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Search by city, locality, PIN code, state, category, date, or time. You can also choose &ldquo;Use current location&rdquo; to find listings within a selected radius. No account is required.
          </p>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-ink">2. Checking Availability & Verification Status</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Each listing displays its Indian Standard Time (IST) schedule, last updated date, and verification status. <strong>Verified</strong> means an administrator has reviewed or confirmed the listing. <strong>Unverified</strong> means it was recently submitted by a contributor and has not yet been independently reviewed.
          </p>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-ink">3. Navigating There</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Tap the Google Maps button on any listing to open universal turn-by-turn directions directly on your phone or browser without using extra mobile data on embedded maps.
          </p>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-ink">4. Contributing & Reporting</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Create a free contributor account to submit new recurring or one-time food distribution locations, update timings, or mark events completed. Visitors can also report outdated listings directly from any listing page.
          </p>
        </div>
      </div>
    </div>
  );
}
