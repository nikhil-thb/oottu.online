import Link from 'next/link';
import { AdSlot } from '@/components/AdSlot';
import { CheckCircleIcon } from '@/components/Icons';
import { ListingCard } from '@/components/ListingCard';
import { SearchBar } from '@/components/SearchBar';
import { getServerLocale, serverFetch } from '@/lib/server-api';
import { siteConfig } from '@/lib/site-config';
import type { HomepageData } from '@/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [{ t }, data] = await Promise.all([
    getServerLocale(),
    serverFetch<HomepageData>('/listings/homepage', { revalidate: 60 }),
  ]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: siteConfig.url,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteConfig.url}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section */}
      <section className="border-b border-border bg-white py-10 sm:py-16">
        <div className="container-page max-w-4xl">
          <p className="section-eyebrow">{siteConfig.tagline}</p>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            {t.hero.headline}
          </h1>
          <p className="mt-3.5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
            {t.hero.description}
          </p>

          <SearchBar
            placeholder={t.hero.searchPlaceholder}
            dateLabel={t.hero.dateLabel}
            searchButton={t.hero.searchButton}
            useLocationLabel={t.hero.useLocation}
            locatingLabel={t.hero.locating}
          />

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/today"
              className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:bg-brand-light hover:text-brand"
            >
              {t.nav.today}
            </Link>
            <Link
              href="/search?daily=true"
              className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:bg-brand-light hover:text-brand"
            >
              Daily Meals
            </Link>
            {(data?.categories || []).slice(0, 5).map((cat) => (
              <Link
                key={cat.id}
                href={`/search?category=${cat.slug}`}
                className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-brand hover:text-brand"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          {/* Simple reassurance strip */}
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-4 text-xs font-medium text-ink-muted">
            <li className="inline-flex items-center gap-1.5">
              <CheckCircleIcon className="h-3.5 w-3.5 text-brand" />
              No login needed to search
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircleIcon className="h-3.5 w-3.5 text-brand" />
              100% free public utility
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircleIcon className="h-3.5 w-3.5 text-brand" />
              28 states &amp; 8 union territories
            </li>
          </ul>
        </div>
      </section>

      <div className="container-page space-y-14 py-10 sm:py-12">
        {/* 1. Food Available Today */}
        <section>
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-ink">{t.sections.availableToday}</h2>
              <p className="mt-0.5 text-sm text-ink-muted">
                Meals scheduled to be served today (IST).
              </p>
            </div>
            <Link href="/today" className="shrink-0 text-sm font-semibold text-brand hover:underline">
              {t.sections.viewAll} →
            </Link>
          </div>
          {data && data.today.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.today.map((item) => (
                <ListingCard key={item.id} listing={item} labels={t.listing} />
              ))}
            </div>
          ) : (
            <div className="card flex flex-col items-start justify-between gap-4 bg-white p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-base font-semibold text-ink">
                  Help build India&apos;s free meal directory
                </p>
                <p className="mt-1 max-w-xl text-sm text-ink-muted">
                  No verified meal locations are posted for today yet. If you know a temple Annadanam, Gurudwara Langar, Bhandara, or community kitchen, share it in under two minutes.
                </p>
              </div>
              <Link href="/submit-listing" className="btn-primary shrink-0">
                {t.sections.contributeCta}
              </Link>
            </div>
          )}
        </section>

        <AdSlot placement="homepage" />

        {/* 2. Daily Food Distribution Locations */}
        {data && data.daily.length > 0 ? (
          <section>
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-ink">{t.sections.dailyLocations}</h2>
              <Link
                href="/search?daily=true"
                className="shrink-0 text-sm font-semibold text-brand hover:underline"
              >
                {t.sections.viewAll} →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.daily.map((item) => (
                <ListingCard key={item.id} listing={item} labels={t.listing} />
              ))}
            </div>
          </section>
        ) : null}

        {/* 3. Popular Cities */}
        <section>
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-ink">{t.sections.popularCities}</h2>
              <p className="mt-0.5 text-sm text-ink-muted">Jump straight to major cities across India.</p>
            </div>
            <Link href="/india" className="shrink-0 text-sm font-semibold text-brand hover:underline">
              {t.nav.browseLocation} →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {(data?.popularCities || []).map((city) => (
              <Link
                key={city.id}
                href={`/cities/${city.slug}`}
                className="card px-3.5 py-3.5 text-center transition-colors hover:border-brand hover:bg-brand-light/40"
              >
                <span className="block text-sm font-semibold text-ink">{city.name}</span>
                {city.state?.name ? (
                  <span className="mt-0.5 block text-xs text-ink-subtle">{city.state.name}</span>
                ) : null}
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Recently Added Listings */}
        {data && data.recent.length > 0 ? (
          <section>
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-ink">{t.sections.recentlyAdded}</h2>
              <Link
                href="/search?sort=recent"
                className="shrink-0 text-sm font-semibold text-brand hover:underline"
              >
                {t.sections.viewAll} →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.recent.map((item) => (
                <ListingCard key={item.id} listing={item} labels={t.listing} />
              ))}
            </div>
          </section>
        ) : null}

        {/* 5. Browse by State */}
        <section>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-ink">{t.sections.browseByState}</h2>
            <Link href="/india" className="shrink-0 text-sm font-semibold text-brand hover:underline">
              {t.sections.viewAll} →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {(data?.states || []).map((st) => (
              <Link
                key={st.id}
                href={`/states/${st.slug}`}
                className="rounded-lg border border-border bg-white px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:bg-brand-light/40 hover:text-brand"
              >
                {st.name}
              </Link>
            ))}
          </div>
        </section>

        {/* 6. How It Works */}
        <section className="card p-6 sm:p-8">
          <p className="section-eyebrow">Simple &amp; transparent</p>
          <h2 className="mt-1 text-xl font-bold text-ink">{t.sections.howItWorks}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-surface p-4">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                1
              </span>
              <h3 className="mt-3 font-semibold text-ink">Search without login</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Browse by city, locality, PIN code, date or nearby location. Anyone can find meals with no account or app download.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-surface p-4">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                2
              </span>
              <h3 className="mt-3 font-semibold text-ink">Check timing &amp; get directions</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Review Indian Standard Time schedules, verification badges and last updated dates, then open Google Maps directly.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-surface p-4">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-saffron text-sm font-bold text-white">
                3
              </span>
              <h3 className="mt-3 font-semibold text-ink">Help keep details accurate</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Verified contributors share new locations for free, and any visitor can report closed services or changed timings.
              </p>
            </div>
          </div>
        </section>

        {/* 7. Community Contribution CTA */}
        <section className="rounded-xl border border-brand/20 bg-brand-light/70 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-ink">{t.sections.contributeTitle}</h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">
              {t.sections.contributeDesc}
            </p>
          </div>
          <div className="mt-4 shrink-0 sm:mt-0">
            <Link href="/submit-listing" className="btn-primary px-6">
              {t.sections.contributeCta}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
