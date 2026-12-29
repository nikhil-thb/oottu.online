import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AnalyticsAndAdScripts } from '@/components/AnalyticsScripts';
import { siteConfig } from '@/lib/site-config';
import { getServerLocale } from '@/lib/server-api';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1B5E3C',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — Free Food & Annadanam Discovery Across India`,
    template: `%s | ${siteConfig.name}`,
  },
  description:
    'Find free food, Annadanam, Gurudwara Langar, Bhandara, community kitchens and NGO food distribution across India. Free public utility with no login required.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: siteConfig.name,
    title: `${siteConfig.name} — Find Free Food Across India`,
    description: siteConfig.tagline,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale } = await getServerLocale();

  return (
    <html lang={locale}>
      <body className="flex min-h-screen flex-col bg-surface font-sans text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-brand focus:px-3 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        <AnalyticsAndAdScripts />
      </body>
    </html>
  );
}
