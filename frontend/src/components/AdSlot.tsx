'use client';

import { useEffect } from 'react';
import { siteConfig } from '@/lib/site-config';

interface AdSlotProps {
  placement: 'homepage' | 'search' | 'listing' | 'city';
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Configurable Google AdSense slot.
 * - Renders nothing when ads are globally disabled or no real publisher ID is configured.
 * - Reserves fixed min-height to prevent Cumulative Layout Shift (CLS).
 * - Never placed on login, registration, listing submission, dashboard, or admin pages.
 */
export function AdSlot({ placement, className = '' }: AdSlotProps) {
  const { enabled, clientId, slots } = siteConfig.ads;
  const slotId = slots[placement];

  useEffect(() => {
    if (!enabled || !clientId || !slotId) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad script blocked or not yet loaded
    }
  }, [enabled, clientId, slotId]);

  if (!enabled || !clientId || !slotId) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`mx-auto my-6 flex min-h-[100px] w-full max-w-[728px] flex-col items-center justify-center rounded border border-border bg-surface-muted/60 px-2 py-2 ${className}`}
    >
      <span className="mb-1 text-[10px] uppercase tracking-wider text-ink-subtle">
        Advertisement
      </span>
      <ins
        className="adsbygoogle block w-full"
        style={{ display: 'block', minHeight: '90px' }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
