'use client';

import React from 'react';
import { siteConfig } from '@/lib/site-config';
import { NavigationIcon } from './Icons';

interface GoogleMapsLinkProps {
  listingId: string;
  url: string;
  label?: string;
  className?: string;
}

export function GoogleMapsLink({
  listingId,
  url,
  label = 'Google Maps',
  className = 'btn-primary !px-3 !py-1.5 !text-xs',
}: GoogleMapsLinkProps) {
  const handleClick = () => {
    try {
      const endpoint = `${siteConfig.apiPublicBase}/listings/${listingId}/map-click`;
      if (navigator.sendBeacon) {
        navigator.sendBeacon(endpoint);
      } else {
        fetch(endpoint, { method: 'POST', keepalive: true }).catch(() => {});
      }
    } catch {
      // Non-blocking metric
    }
  };

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={className}
    >
      <NavigationIcon className="h-3.5 w-3.5" />
      <span>{label}</span>
    </a>
  );
}
