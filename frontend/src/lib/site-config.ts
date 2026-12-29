export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || 'Oottu',
  domain: process.env.NEXT_PUBLIC_SITE_DOMAIN || 'oottu.online',
  tagline:
    process.env.NEXT_PUBLIC_SITE_TAGLINE ||
    'Find a meal. Share a location. Help someone.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://oottu.online').replace(/\/+$/, ''),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'contact@oottu.online',
  defaultLocale: (process.env.NEXT_PUBLIC_DEFAULT_LOCALE || 'en') as 'en' | 'hi' | 'ml',
  apiPublicBase: (process.env.NEXT_PUBLIC_API_URL || '/api/v1').replace(/\/+$/, ''),
  timezone: 'Asia/Kolkata',
  ads: {
    enabled: process.env.NEXT_PUBLIC_ADSENSE_ENABLED === 'true',
    clientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '',
    slots: {
      homepage: process.env.NEXT_PUBLIC_AD_SLOT_HOMEPAGE || '',
      search: process.env.NEXT_PUBLIC_AD_SLOT_SEARCH || '',
      listing: process.env.NEXT_PUBLIC_AD_SLOT_LISTING || '',
      city: process.env.NEXT_PUBLIC_AD_SLOT_CITY || '',
    },
  },
  analytics: {
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '',
  },
};
