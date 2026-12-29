import type { Metadata } from 'next';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function PrivacyPolicyPage() {
  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="text-3xl font-bold text-ink">Privacy Policy</h1>
      <div className="card mt-6 space-y-4 p-6 text-sm leading-relaxed text-ink-muted">
        <p>
          {siteConfig.name} collects only the minimum information required to operate this free public utility.
        </p>
        <h2 className="text-base font-semibold text-ink">Public Visitors</h2>
        <p>
          You do not need an account to browse or search listings. If you use &ldquo;Use current location&rdquo;, your coordinates are used only to perform that immediate search and are not stored on our servers.
        </p>
        <h2 className="text-base font-semibold text-ink">Contributors</h2>
        <p>
          Contributors provide a name, email address, and password (or Google sign-in identifier). Contributor email addresses are never shown publicly. Phone numbers on listings are only displayed when a contributor explicitly chooses to make them visible. You may delete your account at any time from your profile page.
        </p>
        <h2 className="text-base font-semibold text-ink">Cookies & Advertising</h2>
        <p>
          We use essential HTTP-only session cookies for contributor authentication and a language preference cookie. When advertising is enabled, third-party vendors such as Google AdSense may use cookies to serve ads based on prior visits. You may manage ad personalisation through your Google Ads Settings.
        </p>
        <h2 className="text-base font-semibold text-ink">Analytics</h2>
        <p>
          We track privacy-conscious aggregate counts such as active listings, popular cities, and anonymous Google Maps link clicks.
        </p>
        <p>
          Privacy inquiries: <a href={`mailto:${siteConfig.contactEmail}`} className="text-brand underline">{siteConfig.contactEmail}</a>
        </p>
      </div>
    </div>
  );
}
