# Google AdSense Integration Guide

Oottu keeps advertising disabled by default and never uses fabricated publisher IDs.

## Configuration

Set these values in `.env` after your AdSense account is approved and rebuild the frontend image:

```env
NEXT_PUBLIC_ADSENSE_ENABLED=true
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX
NEXT_PUBLIC_AD_SLOT_HOMEPAGE=1234567890
NEXT_PUBLIC_AD_SLOT_SEARCH=2345678901
NEXT_PUBLIC_AD_SLOT_LISTING=3456789012
NEXT_PUBLIC_AD_SLOT_CITY=4567890123
```

To disable advertising globally at any time, set `NEXT_PUBLIC_ADSENSE_ENABLED=false` and rebuild/restart `frontend`.

## Placement Policy

Ads are **only** mounted via `<AdSlot />` on:
- Homepage (`/`)
- Search results (`/search`)
- Listing detail pages (`/listing/[slug]`)
- City pages (`/cities/[city]`)

Ads are **never** placed on `/login`, `/register`, `/submit-listing`, `/dashboard/*`, or `/admin/*`, and each slot reserves a minimum height to prevent layout shifts (CLS).
