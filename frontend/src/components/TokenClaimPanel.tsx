'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/client-api';
import { siteConfig } from '@/lib/site-config';
import type { IssuedToken, TokenSystemInfo } from '@/types';

interface TokenClaimPanelProps {
  listingId: string;
  listingTitle: string;
  listingType: 'ONE_TIME' | 'RECURRING';
  availabilityLabel: string;
  initialTokenSystem: TokenSystemInfo;
}

function formatTime12h(hhmm: string): string {
  if (!hhmm || !hhmm.includes(':')) return hhmm;
  const [hStr, mStr] = hhmm.split(':');
  const h = parseInt(hStr || '0', 10);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr || '00'} ${suffix}`;
}

function downloadTokenPng(token: IssuedToken) {
  const width = 1000;
  const height = 580;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#FAF9F6';
  ctx.fillRect(0, 0, width, height);

  // Card border
  ctx.strokeStyle = '#1B5E3C';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  // Header band
  ctx.fillStyle = '#1B5E3C';
  ctx.fillRect(20, 20, width - 40, 108);

  // Brand & label
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
  ctx.fillText(siteConfig.name, 56, 76);

  ctx.fillStyle = '#DCECE3';
  ctx.font = '20px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${siteConfig.domain}  ·  Free Meal Token`, 56, 108);

  // Right pill: Token #
  ctx.fillStyle = '#C96A1B';
  ctx.fillRect(width - 260, 42, 204, 64);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 32px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`TOKEN #${token.tokenNumber}`, width - 158, 85);
  ctx.textAlign = 'left';

  // Token code highlight
  ctx.fillStyle = '#EAF3EE';
  ctx.fillRect(56, 160, width - 112, 74);
  ctx.fillStyle = '#0F3B25';
  ctx.font = 'bold 30px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(token.tokenCode, width / 2, 208);
  ctx.textAlign = 'left';

  // Details
  ctx.fillStyle = '#1F2421';
  ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
  const titleLine =
    token.listingTitle.length > 46
      ? `${token.listingTitle.slice(0, 43)}...`
      : token.listingTitle;
  ctx.fillText(titleLine, 56, 286);

  ctx.fillStyle = '#555E58';
  ctx.font = '22px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${token.categoryName}  ·  Token ${token.tokenNumber} of ${token.totalTokens}`, 56, 326);

  const locationText = `${token.locality}, ${token.cityName}`;
  ctx.fillText(`Location: ${locationText}`, 56, 374);

  const timeRange =
    token.startTime && token.endTime
      ? `${formatTime12h(token.startTime)} – ${formatTime12h(token.endTime)} IST`
      : 'Check listing for timing';
  ctx.fillText(`Date: ${token.tokenDate}    |    Time: ${timeRange}`, 56, 416);

  // Address line
  const addrLine =
    token.address.length > 68 ? `${token.address.slice(0, 65)}...` : token.address;
  ctx.font = '19px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Address: ${addrLine}`, 56, 456);

  // Footer note
  ctx.strokeStyle = '#E2E0D8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 488);
  ctx.lineTo(width - 56, 488);
  ctx.stroke();

  ctx.fillStyle = '#6E7771';
  ctx.font = '18px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'Please show this free meal token at the food distribution counter. Valid only for the date & time above.',
    56,
    522,
  );

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oottu-token-${token.tokenCode}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}

export function TokenClaimPanel({
  listingId,
  listingTitle,
  listingType,
  availabilityLabel,
  initialTokenSystem,
}: TokenClaimPanelProps) {
  const [tokenInfo, setTokenInfo] = useState<TokenSystemInfo>(initialTokenSystem);
  const [issuedToken, setIssuedToken] = useState<IssuedToken | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState('');

  const storageKey = `oottu_token_${listingId}_${initialTokenSystem.tokenDate || 'current'}`;

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        setIssuedToken(JSON.parse(saved) as IssuedToken);
      }
    } catch {
      // Ignore storage access failures
    }
  }, [storageKey]);

  if (!tokenInfo.enabled || !tokenInfo.totalTokens) {
    return null;
  }

  const remaining = tokenInfo.remainingTokens ?? 0;
  const total = tokenInfo.totalTokens;
  const canClaim = Boolean(tokenInfo.canClaimNow) && remaining > 0;

  let unavailableReason = '';
  if (remaining <= 0) {
    unavailableReason = 'All tokens for this meal have been claimed.';
  } else if (availabilityLabel === 'EXPIRED') {
    unavailableReason = 'This event has ended.';
  } else if (availabilityLabel === 'SCHEDULED') {
    unavailableReason =
      listingType === 'ONE_TIME'
        ? 'Serving time for this event has already ended.'
        : 'Today’s serving window has ended. Check back tomorrow.';
  } else if (listingType === 'RECURRING' && availabilityLabel === 'UPCOMING') {
    unavailableReason = 'This meal is not scheduled for today. Check back on the next serving day.';
  }

  const handleClaim = async () => {
    if (claiming || !canClaim) return;
    setClaiming(true);
    setError('');
    try {
      const res = await apiRequest<{ token: IssuedToken }>(
        `/listings/${listingId}/token`,
        { method: 'POST' },
      );
      setIssuedToken(res.token);
      setTokenInfo((prev) => ({
        ...prev,
        issuedCount: (prev.issuedCount ?? 0) + 1,
        remainingTokens: res.token.remainingTokens,
        isExhausted: res.token.remainingTokens <= 0,
        canClaimNow: res.token.remainingTokens > 0,
      }));
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(res.token));
      } catch {
        // Ignore storage errors
      }
      // Auto-download the PNG token image immediately
      downloadTokenPng(res.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not get token. Please try again.');
    } finally {
      setClaiming(false);
    }
  };

  return (
    <section className="mt-6 rounded-xl border border-saffron/30 bg-saffron-light/60 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-saffron">
            Limited Food — Token System
          </p>
          <p className="mt-1 text-sm font-medium text-ink">
            This volunteer meal has limited servings ({total}{' '}
            {listingType === 'ONE_TIME' ? 'total' : 'per day'}). Please get a free token below before visiting.
          </p>
          <p className="mt-1.5 text-xs font-semibold text-ink-muted">
            {remaining > 0 ? (
              <>
                <span className="text-brand">{remaining}</span> of {total} tokens left
                {tokenInfo.tokenDate ? ` · Date: ${tokenInfo.tokenDate}` : ''}
              </>
            ) : (
              <span className="text-red-700">
                0 of {total} tokens left — Tokens finished
              </span>
            )}
          </p>
        </div>

        {!issuedToken ? (
          <button
            type="button"
            disabled={claiming || !canClaim}
            onClick={handleClaim}
            className="btn-accent shrink-0 px-5"
          >
            {claiming
              ? 'Generating token...'
              : remaining <= 0
                ? 'Tokens finished'
                : !canClaim
                  ? 'Not available now'
                  : 'Get Token'}
          </button>
        ) : null}
      </div>

      {!canClaim && !issuedToken && unavailableReason ? (
        <p className="mt-2 text-xs font-medium text-red-700">{unavailableReason}</p>
      ) : null}

      {error ? (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}

      {issuedToken ? (
        <div className="mt-4 rounded-xl border-2 border-brand bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                Your Free Meal Token
              </p>
              <p className="mt-0.5 text-lg font-bold text-ink">
                Token #{issuedToken.tokenNumber}{' '}
                <span className="text-sm font-normal text-ink-muted">
                  of {issuedToken.totalTokens}
                </span>
              </p>
            </div>
            <span className="rounded-lg bg-brand-light px-3 py-1.5 font-mono text-sm font-bold text-brand">
              {issuedToken.tokenCode}
            </span>
          </div>

          <div className="mt-3 grid gap-2 text-xs text-ink-muted sm:grid-cols-2">
            <p>
              <span className="font-semibold text-ink">Meal:</span> {listingTitle}
            </p>
            <p>
              <span className="font-semibold text-ink">Date:</span> {issuedToken.tokenDate}
            </p>
            <p>
              <span className="font-semibold text-ink">Location:</span> {issuedToken.locality}, {issuedToken.cityName}
            </p>
            {issuedToken.startTime && issuedToken.endTime ? (
              <p>
                <span className="font-semibold text-ink">Time:</span>{' '}
                {formatTime12h(issuedToken.startTime)} – {formatTime12h(issuedToken.endTime)} IST
              </p>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-subtle">
              Show this token image at the food counter.
            </span>
            <button
              type="button"
              onClick={() => downloadTokenPng(issuedToken)}
              className="btn-primary !px-4 !py-2 !text-xs"
            >
              Download Token Image
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
