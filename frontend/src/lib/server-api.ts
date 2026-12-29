import { cookies } from 'next/headers';
import { siteConfig } from './site-config';
import { getDictionary, Locale } from './i18n';
import type { SafeUser } from '@/types';

const INTERNAL_API_BASE = (
  process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000'
).replace(/\/+$/, '');

export async function getServerLocale(): Promise<{ locale: Locale; t: ReturnType<typeof getDictionary>['t'] }> {
  const store = await cookies();
  const raw = store.get('annamap_lang')?.value || siteConfig.defaultLocale;
  return getDictionary(raw);
}

export async function serverFetch<T>(
  path: string,
  options?: { revalidate?: number; auth?: boolean },
): Promise<T | null> {
  const headers: Record<string, string> = {};
  if (options?.auth) {
    const store = await cookies();
    const cookieName = process.env.COOKIE_NAME || 'annamap_session';
    const token = store.get(cookieName)?.value;
    if (token) {
      headers['Cookie'] = `${cookieName}=${token}`;
    }
  }

  try {
    const url = `${INTERNAL_API_BASE}/api/v1${path.startsWith('/') ? path : `/${path}`}`;
    const res = await fetch(url, {
      headers,
      ...(options?.auth || options?.revalidate === 0
        ? { cache: 'no-store' }
        : { next: { revalidate: options?.revalidate ?? 60 } }),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getServerCurrentUser(): Promise<SafeUser | null> {
  const store = await cookies();
  const cookieName = process.env.COOKIE_NAME || 'annamap_session';
  if (!store.get(cookieName)?.value) return null;
  const data = await serverFetch<{ user: SafeUser }>('/auth/me', { auth: true });
  return data?.user || null;
}

export function formatShortDate(iso?: string | null): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = parseInt(hStr || '0', 10);
  const m = mStr || '00';
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m} ${suffix}`;
}

export function getTodayIstDateStr(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function formatFrequency(freq: string, daysOfWeek: number[] = []): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  switch (freq) {
    case 'DAILY':
      return 'Every day';
    case 'WEEKDAYS':
      return 'Mon–Fri';
    case 'WEEKLY':
      return daysOfWeek.length > 0
        ? `Weekly (${daysOfWeek.map((d) => days[d]).join(', ')})`
        : 'Weekly';
    case 'CUSTOM':
      return daysOfWeek.length > 0
        ? daysOfWeek.map((d) => days[d]).join(', ')
        : 'Selected days';
    case 'ONE_TIME':
      return 'One-time event';
    default:
      return freq;
  }
}
