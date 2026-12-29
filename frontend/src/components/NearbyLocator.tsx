'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CrosshairIcon } from './Icons';

export function NearbyLocator({ defaultRadius = 15 }: { defaultRadius?: number }) {
  const router = useRouter();
  const [radius, setRadius] = useState(defaultRadius);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const locate = () => {
    setError('');
    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser.');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoading(false);
        const lat = pos.coords.latitude.toFixed(5);
        const lng = pos.coords.longitude.toFixed(5);
        router.push(`/nearby?lat=${lat}&lng=${lng}&radiusKm=${radius}`);
      },
      () => {
        setLoading(false);
        setError('Could not access your location. Please allow location permission or search by city.');
      },
      { timeout: 10000, maximumAge: 60000 },
    );
  };

  return (
    <div className="card flex flex-wrap items-center gap-3 p-4">
      <label className="flex items-center gap-2 text-sm text-ink-muted">
        Radius:
        <select
          value={radius}
          onChange={(e) => setRadius(Number(e.target.value))}
          className="input-field w-28"
        >
          <option value={5}>5 km</option>
          <option value={10}>10 km</option>
          <option value={15}>15 km</option>
          <option value={25}>25 km</option>
          <option value={50}>50 km</option>
        </select>
      </label>
      <button type="button" onClick={locate} disabled={loading} className="btn-primary">
        <CrosshairIcon className="h-4 w-4" />
        <span>{loading ? 'Finding location...' : 'Find food near me'}</span>
      </button>
      {error ? <p className="w-full text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
