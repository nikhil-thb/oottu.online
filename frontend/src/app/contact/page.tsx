import type { Metadata } from 'next';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = { title: 'Contact' };

export default function ContactPage() {
  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="text-3xl font-bold text-ink">Contact</h1>
      <div className="card mt-6 space-y-4 p-6 text-sm text-ink-muted">
        <p>
          For corrections, verification requests, partnership inquiries, privacy requests, or technical feedback about {siteConfig.name}, please reach out by email:
        </p>
        <p className="text-base font-medium text-brand">
          <a href={`mailto:${siteConfig.contactEmail}`} className="underline">
            {siteConfig.contactEmail}
          </a>
        </p>
        <p>
          To report an incorrect timing, closed kitchen, or spam listing, please use the &ldquo;Report inaccurate information&rdquo; link directly on that listing&apos;s page so moderators can review it quickly.
        </p>
      </div>
    </div>
  );
}
