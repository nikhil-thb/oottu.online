'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { apiRequest } from '@/lib/client-api';
import type { CityItem } from '@/types';
import { CrosshairIcon, MapPinIcon, SearchIcon } from './Icons';

interface SearchBarProps {
  defaultQuery?: string;
  defaultDate?: string;
  placeholder: string;
  dateLabel: string;
  searchButton: string;
  useLocationLabel: string;
  locatingLabel: string;
}

export function SearchBar({
  defaultQuery = '',
  defaultDate = '',
  placeholder,
  dateLabel,
  searchButton,
  useLocationLabel,
  locatingLabel,
}: SearchBarProps) {
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState(defaultQuery);
  const [selectedCity, setSelectedCity] = useState<CityItem | null>(null);
  const [date, setDate] = useState(defaultDate);
  const [suggestions, setSuggestions] = useState<CityItem[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [addingCity, setAddingCity] = useState(false);
  const [cityStatusMsg, setCityStatusMsg] = useState('');
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');

  // Close dropdown when clicking outside
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Debounced city autocomplete (skip for numeric PIN codes)
  useEffect(() => {
    const trimmed = query.trim();
    if (selectedCity && selectedCity.name.toLowerCase() === trimmed.toLowerCase()) {
      setSuggestions([]);
      return;
    }
    if (trimmed.length < 2 || /^\d+$/.test(trimmed)) {
      setSuggestions([]);
      setDropdownOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const res = await apiRequest<CityItem[]>(
          `/locations/cities?q=${encodeURIComponent(trimmed)}`,
        );
        setSuggestions(res || []);
        setDropdownOpen(true);
      } catch {
        setSuggestions([]);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [query, selectedCity]);

  const trimmedQuery = query.trim();
  const isValidNewCityName =
    trimmedQuery.length >= 2 &&
    trimmedQuery.length <= 60 &&
    /^[A-Za-z][A-Za-z\s.'-]*$/.test(trimmedQuery);
  const hasExactMatch = suggestions.some(
    (c) => c.name.toLowerCase() === trimmedQuery.toLowerCase(),
  );
  const showAddOption =
    dropdownOpen && !loadingSuggestions && isValidNewCityName && !hasExactMatch;

  const handleSelectCity = (city: CityItem) => {
    setQuery(city.name);
    setSelectedCity(city);
    setDropdownOpen(false);
    setCityStatusMsg('');
  };

  const handleAddCityInline = async () => {
    if (!isValidNewCityName || addingCity) return;
    setAddingCity(true);
    setCityStatusMsg('');
    try {
      const res = await apiRequest<{ city: CityItem; created: boolean }>(
        '/locations/cities',
        {
          method: 'POST',
          body: JSON.stringify({ name: trimmedQuery }),
        },
      );
      setQuery(res.city.name);
      setSelectedCity(res.city);
      setSuggestions([]);
      setDropdownOpen(false);
      setCityStatusMsg(
        res.created
          ? `Added "${res.city.name}" to the city list.`
          : `"${res.city.name}" is already in the list.`,
      );
    } catch (err) {
      setCityStatusMsg(
        err instanceof Error ? err.message : 'Could not add city. Please try again.',
      );
    } finally {
      setAddingCity(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setDropdownOpen(false);
    const params = new URLSearchParams();
    if (selectedCity && selectedCity.name.toLowerCase() === trimmedQuery.toLowerCase()) {
      params.set('city', selectedCity.slug);
    } else if (trimmedQuery) {
      if (/^[1-9]\d{5}$/.test(trimmedQuery)) {
        params.set('pinCode', trimmedQuery);
      } else {
        params.set('q', trimmedQuery);
      }
    }
    if (date) params.set('date', date);
    const qs = params.toString();
    router.push(qs ? `/search?${qs}` : '/search');
  };

  const handleUseLocation = () => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Location is not supported by your browser. Please search by city or PIN code.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const lat = pos.coords.latitude.toFixed(5);
        const lng = pos.coords.longitude.toFixed(5);
        const params = new URLSearchParams({ lat, lng, radiusKm: '15' });
        if (date) params.set('date', date);
        router.push(`/nearby?${params.toString()}`);
      },
      () => {
        setLocating(false);
        setGeoError('Location permission denied. Please search by city, area, or PIN code.');
      },
      { timeout: 8000, maximumAge: 60000 },
    );
  };

  return (
    <div className="mt-6" ref={wrapperRef}>
      <form
        onSubmit={handleSubmit}
        className="card grid gap-3 p-3.5 sm:grid-cols-[1fr_auto_auto] sm:items-end sm:p-4"
      >
        <div className="relative">
          <label
            htmlFor="hero-query"
            className="mb-1 block text-xs font-semibold text-ink-muted"
          >
            Where are you looking?
          </label>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              id="hero-query"
              type="text"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedCity(null);
                setCityStatusMsg('');
              }}
              onFocus={() => {
                if (suggestions.length > 0 || showAddOption) {
                  setDropdownOpen(true);
                }
              }}
              placeholder={placeholder}
              role="combobox"
              aria-expanded={dropdownOpen}
              aria-autocomplete="list"
              aria-controls="city-autocomplete-list"
              className="input-field pl-9"
            />
          </div>

          {dropdownOpen && (suggestions.length > 0 || showAddOption || loadingSuggestions) ? (
            <ul
              id="city-autocomplete-list"
              role="listbox"
              className="absolute left-0 right-0 top-full z-30 mt-1 max-h-64 overflow-y-auto rounded-lg border border-border-strong bg-white py-1 shadow-sm"
            >
              {loadingSuggestions ? (
                <li className="px-3.5 py-2 text-xs text-ink-subtle">Searching cities...</li>
              ) : null}

              {!loadingSuggestions
                ? suggestions.map((city) => (
                    <li key={city.id} role="option" aria-selected={selectedCity?.id === city.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectCity(city)}
                        className="flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-sm text-ink hover:bg-brand-light/70"
                      >
                        <span className="inline-flex items-center gap-2 font-medium">
                          <MapPinIcon className="h-3.5 w-3.5 text-brand" />
                          {city.name}
                        </span>
                        <span className="text-xs text-ink-subtle">
                          {city.state?.name || (city.isCommunityAdded ? 'Added city' : '')}
                        </span>
                      </button>
                    </li>
                  ))
                : null}

              {showAddOption ? (
                <li className={suggestions.length > 0 ? 'mt-1 border-t border-border pt-1' : ''}>
                  <button
                    type="button"
                    disabled={addingCity}
                    onClick={handleAddCityInline}
                    className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm font-semibold text-brand hover:bg-brand-light disabled:opacity-60"
                  >
                    <span>
                      {addingCity
                        ? `Adding "${trimmedQuery}"...`
                        : `+ Add "${trimmedQuery}"`}
                    </span>
                  </button>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="hero-date"
            className="mb-1 block text-xs font-semibold text-ink-muted"
          >
            {dateLabel} <span className="font-normal text-ink-subtle">(optional)</span>
          </label>
          <input
            id="hero-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input-field sm:w-44"
          />
        </div>

        <button type="submit" className="btn-primary h-[42px] px-6">
          {searchButton}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleUseLocation}
          disabled={locating}
          className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand-light px-3.5 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand hover:text-white disabled:opacity-60"
        >
          <CrosshairIcon className="h-3.5 w-3.5" />
          <span>{locating ? locatingLabel : useLocationLabel}</span>
        </button>
        {cityStatusMsg ? (
          <span className="text-xs font-medium text-brand">{cityStatusMsg}</span>
        ) : null}
        {geoError ? <span className="text-xs text-red-700">{geoError}</span> : null}
      </div>
    </div>
  );
}
