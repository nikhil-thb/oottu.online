import { AdminReportsTable } from '@/components/AdminReportsTable';
import { serverFetch } from '@/lib/server-api';

export default async function AdminReportsPage() {
  const reports = (await serverFetch<never[]>('/admin/reports', { auth: true })) || [];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-ink">Reported Listings</h1>
      <AdminReportsTable initialReports={reports} />
    </div>
  );
}
