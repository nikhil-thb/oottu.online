import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { ProfileManager } from '@/components/ProfileManager';
import { getServerCurrentUser } from '@/lib/server-api';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Profile', robots: { index: false } };

export default async function ProfilePage() {
  const user = await getServerCurrentUser();
  if (!user) redirect('/login?next=/dashboard/profile');

  return (
    <div className="container-page max-w-2xl py-8">
      <Link href="/dashboard" className="text-xs text-brand hover:underline">
        ← Dashboard
      </Link>
      <h1 className="mt-1 mb-6 text-2xl font-bold text-ink">Profile & Account</h1>
      <ProfileManager user={user} />
    </div>
  );
}
