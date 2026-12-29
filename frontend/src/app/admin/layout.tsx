import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerCurrentUser } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getServerCurrentUser();
  if (!user) redirect('/login?next=/admin');
  if (user.role !== 'ADMIN') redirect('/dashboard');

  const tabs = [
    { href: '/admin', label: 'Overview' },
    { href: '/admin/listings', label: 'Listings' },
    { href: '/admin/reports', label: 'Reports' },
    { href: '/admin/users', label: 'Users' },
    { href: '/admin/categories', label: 'Categories' },
    { href: '/admin/analytics', label: 'Analytics' },
  ];

  return (
    <div className="container-page py-8">
      <div className="mb-6 border-b border-border pb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-saffron">
          Administration
        </p>
        <nav className="mt-2 flex flex-wrap gap-2" aria-label="Admin navigation">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className="rounded-md border border-border bg-white px-3 py-1.5 text-xs font-medium text-ink hover:border-brand hover:text-brand"
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>
      {children}
    </div>
  );
}
