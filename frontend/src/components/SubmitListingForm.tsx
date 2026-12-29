'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { apiRequest } from '@/lib/client-api';
import type { Category, CityItem, DistrictItem, StateItem } from '@/types';

interface Props {
  categories: Category[];
  states: StateItem[];
  todayDate: string;
}

const WEEKDAYS = [
  { val: 0, label: 'Sun' },
  { val: 1, label: 'Mon' },
  { val: 2, label: 'Tue' },
  { val: 3, label: 'Wed' },
  { val: 4, label: 'Thu' },
  { val: 5, label: 'Fri' },
  { val: 6, label: 'Sat' },
];

export function SubmitListingForm({ categories, states, todayDate }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [listingType, setListingType] = useState<'RECURRING' | 'ONE_TIME'>('RECURRING');
  const [frequency, setFrequency] = useState<'DAILY' | 'WEEKDAYS' | 'WEEKLY' | 'CUSTOM' | 'ONE_TIME'>('DAILY');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0]);
  const [startDate, setStartDate] = useState(todayDate);
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('12:00');
  const [endTime, setEndTime] = useState('14:00');
  const [stateId, setStateId] = useState('');
  const [districts, setDistricts] = useState<DistrictItem[]>([]);
  const [cities, setCities] = useState<CityItem[]>([]);
  const [districtId, setDistrictId] = useState('');
  const [districtName, setDistrictName] = useState('');
  const [cityId, setCityId] = useState('');
  const [cityName, setCityName] = useState('');
  const [locality, setLocality] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [mapsUrlInput, setMapsUrlInput] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [organisationName, setOrganisationName] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [languageCode, setLanguageCode] = useState('en');
  const [contactPhone, setContactPhone] = useState('');
  const [showContactPhone, setShowContactPhone] = useState(false);
  const [website, setWebsite] = useState('');
  const [tokenSystemEnabled, setTokenSystemEnabled] = useState(false);
  const [totalTokens, setTotalTokens] = useState('50');
  const [photo, setPhoto] = useState<File | null>(null);

  const [preview, setPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [mapsMsg, setMapsMsg] = useState('');

  useEffect(() => {
    if (!stateId) {
      setDistricts([]);
      setCities([]);
      return;
    }
    apiRequest<DistrictItem[]>(`/locations/districts?stateId=${stateId}`)
      .then((res) => setDistricts(res))
      .catch(() => {});
    apiRequest<CityItem[]>(`/locations/cities?stateId=${stateId}`)
      .then((res) => setCities(res))
      .catch(() => {});
    setDistrictId('');
    setCityId('');
  }, [stateId]);

  const handleExtractMaps = async () => {
    setMapsMsg('');
    if (!mapsUrlInput.trim()) return;
    try {
      const res = await apiRequest<{ ok: boolean; latitude?: number; longitude?: number; message?: string }>(
        `/listings/parse-maps-url?url=${encodeURIComponent(mapsUrlInput.trim())}`,
      );
      if (res.ok && res.latitude !== undefined && res.longitude !== undefined) {
        setLatitude(String(res.latitude));
        setLongitude(String(res.longitude));
        setMapsMsg('Coordinates extracted successfully.');
      } else {
        setMapsMsg(res.message || 'Could not detect coordinates. Enter latitude & longitude manually.');
      }
    } catch {
      setMapsMsg('Failed to parse Google Maps link.');
    }
  };

  const toggleDay = (d: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort(),
    );
  };

  const handleUseMyPin = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setLatitude(pos.coords.latitude.toFixed(6));
      setLongitude(pos.coords.longitude.toFixed(6));
      setMapsMsg('Current GPS coordinates filled.');
    });
  };

  const handleFinalSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        categoryId,
        listingType,
        stateId,
        ...(districtId ? { districtId } : { districtName: districtName.trim() }),
        ...(cityId ? { cityId } : { cityName: cityName.trim() }),
        locality: locality.trim(),
        address: address.trim(),
        ...(pinCode.trim() ? { pinCode: pinCode.trim() } : {}),
        ...(latitude && longitude
          ? { latitude: Number(latitude), longitude: Number(longitude) }
          : { googleMapsUrl: mapsUrlInput.trim() }),
        ...(organisationName.trim() ? { organisationName: organisationName.trim() } : {}),
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(instructions.trim() ? { instructions: instructions.trim() } : {}),
        languageCode,
        ...(contactPhone.trim() ? { contactPhone: contactPhone.trim(), showContactPhone } : {}),
        ...(website.trim() ? { website: website.trim() } : {}),
        tokenSystemEnabled,
        ...(tokenSystemEnabled ? { totalTokens: Number(totalTokens) } : {}),
        schedule: {
          frequency: listingType === 'ONE_TIME' ? 'ONE_TIME' : frequency,
          daysOfWeek: frequency === 'WEEKLY' || frequency === 'CUSTOM' ? daysOfWeek : [],
          startDate,
          ...(endDate ? { endDate } : {}),
          startTime,
          endTime,
        },
      };

      const res = await apiRequest<{ listing: { id: string; slug: string }; message: string }>(
        '/listings',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      );

      // Optional image upload
      if (photo && res.listing.id) {
        const fd = new FormData();
        fd.append('file', photo);
        await apiRequest(`/uploads/listings/${res.listing.id}/image`, {
          method: 'POST',
          body: fd,
        }).catch(() => {});
      }

      router.push(`/listing/${res.listing.slug}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish listing.');
      setPreview(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (preview) {
    const selectedCategory = categories.find((c) => c.id === categoryId)?.name;
    const selectedState = states.find((s) => s.id === stateId)?.name;
    return (
      <form onSubmit={handleFinalSubmit} className="card space-y-4 p-6">
        <h2 className="text-xl font-bold text-ink">Preview Before Publishing</h2>
        <p className="text-sm text-ink-muted">
          Please confirm the location, coordinates, and timings are accurate. Eligible submissions appear publicly as Published (Unverified) until reviewed by an administrator.
        </p>
        <dl className="grid gap-3 rounded-lg border border-border bg-surface p-4 text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-ink-subtle">Name</dt><dd className="font-medium text-ink">{title}</dd></div>
          <div><dt className="text-xs text-ink-subtle">Category</dt><dd className="font-medium text-ink">{selectedCategory}</dd></div>
          <div><dt className="text-xs text-ink-subtle">Location</dt><dd>{locality}, {address} ({selectedState})</dd></div>
          <div><dt className="text-xs text-ink-subtle">Coordinates</dt><dd>{latitude}, {longitude}</dd></div>
          <div><dt className="text-xs text-ink-subtle">Schedule (IST)</dt><dd>{listingType} · {frequency} · {startTime} – {endTime}</dd></div>
          <div><dt className="text-xs text-ink-subtle">Start Date</dt><dd>{startDate}{endDate ? ` to ${endDate}` : ''}</dd></div>
          {tokenSystemEnabled ? (
            <div className="sm:col-span-2">
              <dt className="text-xs text-ink-subtle">Token System</dt>
              <dd className="font-medium text-saffron">
                Enabled — {totalTokens} free meal tokens {listingType === 'ONE_TIME' ? 'total' : 'per day'}
              </dd>
            </div>
          ) : null}
        </dl>
        {error ? <p className="rounded bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Publishing...' : 'Confirm & Publish Listing'}
          </button>
          <button type="button" onClick={() => setPreview(false)} className="btn-secondary">
            Edit details
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError('');
        setPreview(true);
      }}
      className="card space-y-6 p-5 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-ink">
            Event or service name *
          </label>
          <input
            required
            minLength={4}
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Temple Daily Noon Annadanam"
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Category *</label>
          <select
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="input-field"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Organisation name (optional)</label>
          <input
            value={organisationName}
            onChange={(e) => setOrganisationName(e.target.value)}
            placeholder="Temple, Gurudwara, Trust, NGO..."
            className="input-field"
          />
        </div>
      </div>

      {/* Location section */}
      <div className="space-y-4 border-t border-border pt-5">
        <h2 className="text-base font-semibold text-ink">Location Details</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">State / UT *</label>
            <select
              required
              value={stateId}
              onChange={(e) => setStateId(e.target.value)}
              className="input-field"
            >
              <option value="">Select state</option>
              {states.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">District *</label>
            {districts.length > 0 ? (
              <select
                value={districtId}
                onChange={(e) => {
                  setDistrictId(e.target.value);
                  if (e.target.value) setDistrictName('');
                }}
                className="input-field"
              >
                <option value="">Select or enter below</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            ) : null}
            {!districtId ? (
              <input
                required={!districtId}
                value={districtName}
                onChange={(e) => setDistrictName(e.target.value)}
                placeholder="Or type district name"
                className="input-field mt-1.5"
              />
            ) : null}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">City / Town *</label>
            {cities.length > 0 ? (
              <select
                value={cityId}
                onChange={(e) => {
                  setCityId(e.target.value);
                  if (e.target.value) setCityName('');
                }}
                className="input-field"
              >
                <option value="">Select or enter below</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : null}
            {!cityId ? (
              <input
                required={!cityId}
                value={cityName}
                onChange={(e) => setCityName(e.target.value)}
                placeholder="Or type city name"
                className="input-field mt-1.5"
              />
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Locality / Area *</label>
            <input
              required
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g. MG Road, East Fort"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">PIN code (optional)</label>
            <input
              pattern="[1-9][0-9]{5}"
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value)}
              placeholder="6-digit Indian PIN code"
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Full address *</label>
          <input
            required
            minLength={5}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Building/landmark, street, area"
            className="input-field"
          />
        </div>

        <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-ink">Map Coordinates *</span>
            <button
              type="button"
              onClick={handleUseMyPin}
              className="text-xs font-medium text-brand hover:underline"
            >
              Use my current GPS pin
            </button>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={mapsUrlInput}
              onChange={(e) => setMapsUrlInput(e.target.value)}
              placeholder="Paste a Google Maps URL to auto-fill coordinates"
              className="input-field flex-1"
            />
            <button type="button" onClick={handleExtractMaps} className="btn-secondary shrink-0">
              Extract pin
            </button>
          </div>
          {mapsMsg ? <p className="text-xs text-brand">{mapsMsg}</p> : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              type="number"
              step="any"
              min="-90"
              max="90"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="Latitude (e.g. 9.9312)"
              className="input-field"
            />
            <input
              required
              type="number"
              step="any"
              min="-180"
              max="180"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="Longitude (e.g. 76.2673)"
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Schedule section */}
      <div className="space-y-4 border-t border-border pt-5">
        <h2 className="text-base font-semibold text-ink">Schedule (Indian Standard Time)</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Listing type *</label>
            <select
              value={listingType}
              onChange={(e) => {
                const v = e.target.value as 'RECURRING' | 'ONE_TIME';
                setListingType(v);
                setFrequency(v === 'ONE_TIME' ? 'ONE_TIME' : 'DAILY');
              }}
              className="input-field"
            >
              <option value="RECURRING">Recurring service</option>
              <option value="ONE_TIME">One-time event</option>
            </select>
          </div>
          {listingType === 'RECURRING' ? (
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Frequency *</label>
              <select
                value={frequency}
                onChange={(e) =>
                  setFrequency(e.target.value as 'DAILY' | 'WEEKDAYS' | 'WEEKLY' | 'CUSTOM')
                }
                className="input-field"
              >
                <option value="DAILY">Every day</option>
                <option value="WEEKDAYS">Weekdays (Mon–Fri)</option>
                <option value="WEEKLY">Weekly</option>
                <option value="CUSTOM">Selected weekdays</option>
              </select>
            </div>
          ) : null}
        </div>

        {listingType === 'RECURRING' && (frequency === 'WEEKLY' || frequency === 'CUSTOM') ? (
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((d) => (
              <button
                key={d.val}
                type="button"
                onClick={() => toggleDay(d.val)}
                className={`rounded border px-3 py-1 text-xs font-medium ${
                  daysOfWeek.includes(d.val)
                    ? 'border-brand bg-brand text-white'
                    : 'border-border-strong bg-white text-ink-muted'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Start date *</label>
            <input
              required
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              End date {listingType === 'RECURRING' ? '(optional)' : ''}
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Start time *</label>
            <input
              required
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">End time *</label>
            <input
              required
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Optional limited-food token system */}
        <div className="rounded-lg border border-saffron/30 bg-saffron-light/40 p-4">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={tokenSystemEnabled}
              onChange={(e) => setTokenSystemEnabled(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              <span className="block text-sm font-semibold text-ink">
                Limited food — enable token system
              </span>
              <span className="block text-xs text-ink-muted">
                Visitors will see a &ldquo;Get Token&rdquo; button on the listing details card and can download a free meal token image until tokens run out.
              </span>
            </span>
          </label>

          {tokenSystemEnabled ? (
            <div className="mt-3 max-w-xs pl-6">
              <label className="mb-1 block text-xs font-semibold text-ink">
                Number of tokens available ({listingType === 'ONE_TIME' ? 'total' : 'per day'}) *
              </label>
              <input
                required
                type="number"
                min={1}
                max={5000}
                value={totalTokens}
                onChange={(e) => setTotalTokens(e.target.value)}
                placeholder="e.g. 50"
                className="input-field"
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* Optional details */}
      <div className="space-y-4 border-t border-border pt-5">
        <h2 className="text-base font-semibold text-ink">Optional Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief info about meals served..."
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Additional instructions</label>
            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. Enter through east gate, token counter opens at 11:30 AM"
              className="input-field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Contact phone</label>
            <input
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="Optional"
              className="input-field"
            />
            <label className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-ink-muted">
              <input
                type="checkbox"
                checked={showContactPhone}
                onChange={(e) => setShowContactPhone(e.target.checked)}
              />
              Show this number publicly
            </label>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Website</label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://..."
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Listing language</label>
            <select
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              className="input-field"
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="ml">Malayalam</option>
              <option value="ta">Tamil</option>
              <option value="kn">Kannada</option>
              <option value="te">Telugu</option>
              <option value="bn">Bengali</option>
              <option value="mr">Marathi</option>
              <option value="gu">Gujarati</option>
              <option value="pa">Punjabi</option>
              <option value="or">Odia</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">
            Photograph (optional, max 2 MB, auto-converted to WebP)
          </label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            className="text-sm text-ink-muted"
          />
        </div>
      </div>

      {error ? <p className="rounded bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}

      <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
        <button type="submit" className="btn-primary px-6">
          Preview Listing
        </button>
      </div>
    </form>
  );
}
