import { HeaderClient } from './HeaderClient';
import { siteConfig } from '@/lib/site-config';
import { getServerCurrentUser, getServerLocale } from '@/lib/server-api';

export async function Header() {
  const [{ locale, t }, user] = await Promise.all([
    getServerLocale(),
    getServerCurrentUser(),
  ]);

  return (
    <HeaderClient
      siteName={siteConfig.name}
      locale={locale}
      labels={t.nav}
      user={user}
    />
  );
}
