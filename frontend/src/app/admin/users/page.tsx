import { formatShortDate, serverFetch } from '@/lib/server-api';

interface UserRow {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  role: { name: string };
  _count: { listings: number };
}

export default async function AdminUsersPage() {
  const data = await serverFetch<{ items: UserRow[]; total: number }>('/admin/users?limit=50', {
    auth: true,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-ink">Registered Users ({data?.total || 0})</h1>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead className="border-b border-border bg-surface-muted text-ink-subtle">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3">Listings</th>
              <th className="p-3">Status</th>
              <th className="p-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(data?.items || []).map((u) => (
              <tr key={u.id}>
                <td className="p-3 font-medium text-ink">{u.name}</td>
                <td className="p-3 text-ink-muted">{u.email}</td>
                <td className="p-3"><span className="badge bg-surface-muted">{u.role.name}</span></td>
                <td className="p-3 text-ink-muted">{u._count.listings}</td>
                <td className="p-3">{u.isActive ? 'Active' : 'Suspended'}</td>
                <td className="p-3 text-ink-subtle">{formatShortDate(u.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
