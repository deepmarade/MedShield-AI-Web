import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Search,
  Server,
  ShieldAlert
} from 'lucide-react';
import { API_BASE_URL, searchMedicinesFromApi } from '../api/medicineSearchApi.js';
import { useDebounce } from '../hooks/useDebounce.js';

export function LiveMedicineSearch({ authToken = '' }) {
  const [baseUrl, setBaseUrl] = useState(API_BASE_URL);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 350);

  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'empty' | 'error'
  const [results, setResults] = useState([]);
  const [errorInfo, setErrorInfo] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (!trimmed) {
      setStatus('idle');
      setResults([]);
      setErrorInfo(null);
      return undefined;
    }

    const controller = new AbortController();
    let active = true;

    async function runSearch() {
      setStatus('loading');
      setErrorInfo(null);

      const res = await searchMedicinesFromApi(trimmed, {
        signal: controller.signal,
        token: authToken,
        baseUrl
      });

      if (!active || res.errorType === 'cancelled') return;

      if (!res.ok) {
        setResults([]);
        setErrorInfo(res);
        setStatus('error');
        return;
      }

      if (res.items.length === 0) {
        setResults([]);
        setStatus('empty');
      } else {
        setResults(res.items);
        setStatus('success');
      }
    }

    runSearch();
    return () => {
      active = false;
      controller.abort();
    };
  }, [debouncedQuery, authToken, baseUrl, retryTick]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim()) {
      setStatus('idle');
      setResults([]);
      setErrorInfo({ errorType: 'validation', message: 'Please enter a medicine name or ingredient.' });
      return;
    }
    setRetryTick((n) => n + 1);
  }

  return (
    <section aria-label="Live medicine API search" className="space-y-4">
      <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-3 text-xs text-blue-950">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-semibold">
            <Server className="h-4 w-4 text-blue-700" aria-hidden="true" />
            Live Backend API Endpoint (no local demo fallback)
          </span>
          <span className="font-mono text-[11px] text-blue-800">GET /api/v1/medicines?q=…</span>
        </div>
        <div className="mt-2">
          <label htmlFor="api-base-url" className="sr-only">
            Backend API Base URL
          </label>
          <input
            id="api-base-url"
            type="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://your-api.onrender.com"
            className="w-full rounded-lg border border-blue-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-2">
        <label htmlFor="live-med-search" className="block text-sm font-semibold text-slate-900">
          Search medicines on live server
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="live-med-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (errorInfo?.errorType === 'validation') setErrorInfo(null);
              }}
              placeholder="Type a brand name, generic ingredient, or manufacturer..."
              autoComplete="off"
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Search
          </button>
        </div>
        {errorInfo?.errorType === 'validation' && (
          <p role="alert" className="text-xs font-medium text-rose-700">
            {errorInfo.message}
          </p>
        )}
      </form>

      <div aria-live="polite" className="space-y-4">
        {status === 'idle' && !errorInfo && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
            Start typing a medicine name to query your live backend API directly.
          </div>
        )}

        {status === 'loading' && (
          <div className="flex items-center justify-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-6 text-sm font-medium text-blue-900">
            <Loader2 className="h-5 w-5 animate-spin text-blue-600" aria-hidden="true" />
            <span>Searching live API for “{debouncedQuery.trim()}”…</span>
          </div>
        )}

        {status === 'empty' && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
            <p className="text-sm font-semibold text-slate-900">
              No results found for “{debouncedQuery.trim()}”
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Check spelling, try a generic ingredient name, or confirm directly with a pharmacist.
            </p>
          </div>
        )}

        {status === 'error' && errorInfo && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  {errorInfo.errorType === 'timeout'
                    ? 'API Timeout'
                    : errorInfo.errorType === 'network'
                    ? 'Network Error'
                    : errorInfo.errorType === 'auth'
                    ? 'Unauthorized'
                    : 'Server Error'}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-rose-800">{errorInfo.message}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRetryTick((n) => n + 1)}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-600">
              Showing <strong>{results.length}</strong> live API result(s) for “{debouncedQuery.trim()}”
            </p>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {results.map((med) => (
                <article
                  key={med.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900">{med.name}</h3>
                      {med.genericName && (
                        <p className="text-xs text-slate-600">{med.genericName}</p>
                      )}
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        med.isVerified
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-slate-100 text-slate-700'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {med.isVerified ? 'Verified DB' : med.source}
                    </span>
                  </div>

                  {med.description && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">{med.description}</p>
                  )}

                  <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs">
                    {med.strength && (
                      <div>
                        <dt className="text-slate-500">Strength</dt>
                        <dd className="font-semibold text-slate-900">{med.strength}</dd>
                      </div>
                    )}
                    {med.dosageForm && (
                      <div>
                        <dt className="text-slate-500">Dosage form</dt>
                        <dd className="font-semibold text-slate-900">{med.dosageForm}</dd>
                      </div>
                    )}
                    {med.manufacturer && (
                      <div>
                        <dt className="text-slate-500">Manufacturer</dt>
                        <dd className="font-medium text-slate-800">{med.manufacturer}</dd>
                      </div>
                    )}
                    {med.availability && (
                      <div>
                        <dt className="text-slate-500">Availability</dt>
                        <dd className="font-medium text-slate-800">{med.availability}</dd>
                      </div>
                    )}
                  </dl>

                  {med.dosageInfo && (
                    <p className="mt-2.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                      <strong>Dosage note:</strong> {med.dosageInfo}
                    </p>
                  )}
                </article>
              ))}
            </div>

            <aside className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <p>
                Results come directly from the configured server API for informational reference
                only. Always confirm medicine identity and dosing with a pharmacist or doctor.
              </p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
