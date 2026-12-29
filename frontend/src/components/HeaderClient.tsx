'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { CloseIcon, LogoMark, MenuIcon } from './Icons';
import { SUPPORTED_LOCALES, type Dictionary, type Locale } from '@/lib/i18n';
import type { SafeUser } from '@/types';

interface HeaderClientProps {
  siteName: string;
  locale: Locale;
  labels: Dictionary['nav'];
  user: SafeUser | null;
}

export function HeaderClient({ siteName, locale, labels, user }: HeaderClientProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLangChange = (newLocale: string) => {
    document.cookie = `annamap_lang=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  };

  const navItems = [
    { href: '/search', label: labels.findFood },
    { href: '/today', label: labels.today },
    { href: '/nearby', label: labels.nearby },
    { href: '/india', label: labels.browseLocation },
  ];

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-sm">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 font-bold tracking-tight text-ink"
        >
          <LogoMark className="h-8 w-8" />
          <span className="text-lg leading-none">{siteName}</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive(item.href)
                  ? 'bg-brand-light text-brand'
                  : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <select
            aria-label="Select language"
            value={locale}
            onChange={(e) => handleLangChange(e.target.value)}
            className="rounded-lg border border-border-strong bg-white px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-brand"
          >
            {SUPPORTED_LOCALES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeLabel}
              </option>
            ))}
          </select>

          <Link
            href="/submit-listing"
            className="btn-secondary !px-3 !py-1.5 !text-xs font-semibold"
          >
            + {labels.submitListing}
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'ADMIN' ? (
                <Link href="/admin" className="btn-secondary !px-3 !py-1.5 !text-xs">
                  {labels.admin}
                </Link>
              ) : null}
              <Link href="/dashboard" className="btn-primary !px-3 !py-1.5 !text-xs">
                {labels.dashboard}
              </Link>
            </div>
          ) : (
            <Link href="/login" className="btn-primary !px-3.5 !py-1.5 !text-xs">
              {labels.login}
            </Link>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-ink hover:bg-surface-muted md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-border bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                isActive('/') ? 'bg-brand-light text-brand' : 'text-ink hover:bg-surface-muted'
              }`}
            >
              {labels.home}
            </Link>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive(item.href)
                    ? 'bg-brand-light text-brand'
                    : 'text-ink hover:bg-surface-muted'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/submit-listing"
              onClick={() => setOpen(false)}
              className="mt-1 rounded-lg bg-brand-light px-3 py-2 text-sm font-semibold text-brand"
            >
              + {labels.submitListing}
            </Link>

            <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
              <select
                aria-label="Select language"
                value={locale}
                onChange={(e) => handleLangChange(e.target.value)}
                className="rounded-lg border border-border-strong bg-white px-2.5 py-2 text-xs font-medium"
              >
                {SUPPORTED_LOCALES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeLabel}
                  </option>
                ))}
              </select>
              {user ? (
                <div className="flex gap-2">
                  {user.role === 'ADMIN' ? (
                    <Link
                      href="/admin"
                      onClick={() => setOpen(false)}
                      className="btn-secondary !px-3 !py-2 !text-xs"
                    >
                      {labels.admin}
                    </Link>
                  ) : null}
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="btn-primary !px-3 !py-2 !text-xs"
                  >
                    {labels.dashboard}
                  </Link>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="btn-primary !px-4 !py-2 !text-xs"
                >
                  {labels.login}
                </Link>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
