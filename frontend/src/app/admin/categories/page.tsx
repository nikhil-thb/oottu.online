import { serverFetch } from '@/lib/server-api';

interface AdminCategoryRow {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  displayOrder: number;
  isActive: boolean;
  _count: { listings: number };
}

export default async function AdminCategoriesPage() {
  const categories =
    (await serverFetch<AdminCategoryRow[]>('/admin/categories', { auth: true })) || [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-ink">Food Distribution Categories</h1>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[540px] text-left text-xs">
          <thead className="border-b border-border bg-surface-muted text-ink-subtle">
            <tr>
              <th className="p-3">Order</th>
              <th className="p-3">Name</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Listings</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="p-3 text-ink-subtle">{c.displayOrder}</td>
                <td className="p-3 font-medium text-ink">{c.name}</td>
                <td className="p-3 text-ink-muted">{c.slug}</td>
                <td className="p-3 text-ink-muted">{c._count.listings}</td>
                <td className="p-3">{c.isActive ? 'Active' : 'Inactive'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
