import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Listing Guidelines' };

export default function ListingGuidelinesPage() {
  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="text-3xl font-bold text-ink">Listing Guidelines</h1>
      <div className="card mt-6 space-y-4 p-6 text-sm leading-relaxed text-ink-muted">
        <p className="font-medium text-ink">Accepted listings:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Daily or scheduled temple Annadanam free to all visitors.</li>
          <li>Gurudwara Langar services.</li>
          <li>Public Bhandara and community feasts.</li>
          <li>NGO, charitable trust, hospital-side, or community kitchen free meal distributions.</li>
          <li>Free meals provided by any religious or civic organisation without discrimination.</li>
        </ul>
        <p className="font-medium text-ink">Not accepted:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Paid restaurants, subsidised canteens, or food delivery services.</li>
          <li>Fundraising or donation collection posts.</li>
          <li>Private invitations or events not open to the general public.</li>
          <li>Duplicate submissions or inaccurate map coordinates.</li>
        </ul>
      </div>
    </div>
  );
}
