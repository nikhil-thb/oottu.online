import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { SubmitListingForm } from '@/components/SubmitListingForm';
import { getServerCurrentUser, getTodayIstDateStr, serverFetch } from '@/lib/server-api';
import type { Category, StateItem } from '@/types';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Submit a Free Food Listing' };

export default async function SubmitListingPage() {
  const user = await getServerCurrentUser();
  if (!user) {
    redirect('/login?next=/submit-listing');
  }

  const [categories, states] = await Promise.all([
    serverFetch<Category[]>('/categories', { revalidate: 300 }),
    serverFetch<StateItem[]>('/locations/states', { revalidate: 300 }),
  ]);

  return (
    <div className="container-page max-w-4xl py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink">Submit a Free Food Location</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Submitting a listing is completely free. Please share only genuine free meals open to the public.
        </p>
      </div>
      <SubmitListingForm
        categories={categories || []}
        states={states || []}
        todayDate={getTodayIstDateStr()}
      />
    </div>
  );
}
