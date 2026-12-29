import Link from 'next/link';
import { LogoMark } from './Icons';
import { siteConfig } from '@/lib/site-config';
import { getServerLocale } from '@/lib/server-api';

export async function Footer() {
  const { t } = await getServerLocale();

  return (
    <footer className="mt-16 border-t border-border bg-white">
      <div className="container-page py-10">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div className="sm:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2 font-bold text-ink">
              <LogoMark className="h-7 w-7" />
              <span className="text-base">{siteConfig.name}</span>
            </Link>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-ink-muted">
              {t.footer.mission}
            </p>
            <p className="mt-1.5 text-xs font-semibold text-brand">{t.footer.freeNote}</p>
            <p className="mt-2 text-xs text-ink-subtle">
              <a href={siteConfig.url} className="font-medium text-ink-muted hover:text-brand">
                {siteConfig.domain}
              </a>
              {' · '}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-medium text-ink-muted hover:text-brand"
              >
                {siteConfig.contactEmail}
              </a>
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              Find Meals
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><Link href="/today" className="hover:text-brand">Available Today</Link></li>
              <li><Link href="/nearby" className="hover:text-brand">Nearby Food</Link></li>
              <li><Link href="/search?daily=true" className="hover:text-brand">Daily Meals</Link></li>
              <li><Link href="/india" className="hover:text-brand">Browse by State</Link></li>
              <li><Link href="/submit-listing" className="hover:text-brand">{t.nav.submitListing}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              Information
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><Link href="/about" className="hover:text-brand">{t.footer.about}</Link></li>
              <li><Link href="/how-it-works" className="hover:text-brand">{t.footer.howItWorks}</Link></li>
              <li><Link href="/listing-guidelines" className="hover:text-brand">{t.footer.guidelines}</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-brand">{t.footer.privacy}</Link></li>
              <li><Link href="/terms" className="hover:text-brand">{t.footer.terms}</Link></li>
              <li><Link href="/contact" className="hover:text-brand">{t.footer.contact}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-border pt-4 text-xs text-ink-subtle sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {siteConfig.name} ({siteConfig.domain}). {siteConfig.tagline}
          </p>
          <p>All timings are shown in Indian Standard Time (IST).</p>
        </div>
      </div>
    </footer>
  );
}
