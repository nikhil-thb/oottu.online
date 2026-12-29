'use client';

import { useState } from 'react';
import { MapPinIcon } from './Icons';

interface MapToggleProps {
  latitude: number;
  longitude: number;
  title: string;
}

/**
 * Lightweight on-demand OpenStreetMap preview.
 * Zero JavaScript map libraries loaded; iframe loads ONLY when the user clicks "Show map".
 */
export function MapToggle({ latitude, longitude, title }: MapToggleProps) {
  const [visible, setVisible] = useState(false);

  const delta = 0.008;
  const bbox = `${(longitude - delta).toFixed(5)},${(latitude - delta).toFixed(5)},${(longitude + delta).toFixed(5)},${(latitude + delta).toFixed(5)}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude.toFixed(5)},${longitude.toFixed(5)}`;

  if (!visible) {
    return (
      <button
        type="button"
        onClick={() => setVisible(true)}
        className="btn-secondary w-full sm:w-auto"
      >
        <MapPinIcon className="h-4 w-4 text-brand" />
        <span>Show map preview</span>
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-lg border border-border bg-surface-muted">
        <iframe
          title={`Map location for ${title}`}
          src={src}
          className="h-64 w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="text-xs font-medium text-ink-muted underline hover:text-ink"
      >
        Hide map preview
      </button>
    </div>
  );
}
