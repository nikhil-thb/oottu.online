import type { Metadata } from 'next';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = { title: 'Terms of Use' };

export default function TermsPage() {
  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="text-3xl font-bold text-ink">Terms of Use</h1>
      <div className="card mt-6 space-y-4 p-6 text-sm leading-relaxed text-ink-muted">
        <p>
          {siteConfig.name} is an informational directory of free food distribution locations across India. We do not prepare, deliver, or sell food, and we do not collect donations on behalf of any organisation.
        </p>
        <p>
          While administrators and contributors strive to keep timings and locations accurate, schedules can change due to festivals, weather, or supply availability. Always review the verification badge and last updated date before travelling long distances.
        </p>
        <p>
          Contributors agree to submit only genuine, free food distribution services with accurate locations and timings. Commercial restaurant ads, paid meal promotions, donation solicitations, or misleading submissions will be removed.
        </p>
      </div>
    </div>
  );
}
