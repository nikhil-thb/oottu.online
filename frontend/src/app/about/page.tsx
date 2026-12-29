import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = { title: 'About' };

export default function AboutPage() {
  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="text-3xl font-bold text-ink">About {siteConfig.name}</h1>
      <div className="card mt-6 space-y-4 p-6 text-sm leading-relaxed text-ink-muted">
        <p>
          <strong className="text-ink">{siteConfig.name}</strong> is a free, community-driven public utility created to help anyone across India find free food, Annadanam, Gurudwara Langar, Bhandara, community kitchens, and NGO meal distribution services.
        </p>
        <p>
          People searching for food never have to register, log in, or pay a fee. Volunteers, organisations, and members of the public can contribute locations completely free of charge.
        </p>
        <p>
          The platform is inclusive and does not restrict listings by religion, caste, or community. Every free meal service open to the public is welcome.
        </p>
        <p>
          To keep hosting, domain, and basic maintenance costs sustainable, the platform may display non-intrusive online advertisements (such as Google AdSense). Advertisements are never shown on login, registration, or listing submission pages and never block essential directions or timing details.
        </p>
        <div className="pt-2">
          <Link href="/submit-listing" className="btn-primary">
            Submit a free food location
          </Link>
        </div>
      </div>
    </div>
  );
}
