import React, { useMemo, useState } from 'react';
import { Database, Search } from 'lucide-react';
import { DATASET_META, DOSAGE_FORMS } from '../data/medicines.js';
import { StatusBadge } from './StatusBadge.jsx';

export function CatalogView({ records, onSelectRecord }) {
  const [filterText, setFilterText] = useState('');
  const [formFilter, setFormFilter] = useState('All forms');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'demo' | 'synthetic'

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return records.filter((rec) => {
      if (formFilter !== 'All forms' && rec.dosageForm !== formFilter) return false;
      if (typeFilter !== 'all' && rec.recordType !== typeFilter) return false;
      if (!q) return true;
      return [rec.id, rec.medicineName, rec.activeIngredient, rec.manufacturer, ...(rec.aliases || [])]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [records, filterText, formFilter, typeFilter]);

  return (
    <section aria-label="Demonstration reference catalog" className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
              <Database className="h-5 w-5 text-brand-700" aria-hidden="true" />
              Reference Catalog (Demonstration Dataset)
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              {DATASET_META.disclaimer} Dataset version:{' '}
              <span className="font-mono text-xs">{DATASET_META.version}</span>.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {filtered.length} of {records.length} entries
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              Filter reference catalog
            </label>
            <input
              id="catalog-search"
              type="text"
              aria-label="Filter reference catalog by name, ingredient, or manufacturer"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter name, ingredient, or manufacturer..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label htmlFor="catalog-form" className="sr-only">
              Filter by dosage form
            </label>
            <select
              id="catalog-form"
              aria-label="Filter by dosage form"
              value={formFilter}
              onChange={(e) => setFormFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              {DOSAGE_FORMS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="catalog-type" className="sr-only">
              Filter by record type
            </label>
            <select
              id="catalog-type"
              aria-label="Filter by record type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="all">All record types</option>
              <option value="demo">Demo sample records</option>
              <option value="synthetic">Synthetic test records (Appendix C)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((rec) => (
          <article
            key={rec.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold leading-snug text-slate-900">
                    {rec.medicineName}
                  </h2>
                  <p className="font-mono text-xs text-slate-500">{rec.id}</p>
                </div>
                <div className="shrink-0">
                  <StatusBadge status={rec.recordType} />
                </div>
              </div>

              <dl className="mt-3.5 space-y-1.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Active ingredient</dt>
                  <dd className="text-right font-medium text-slate-900">{rec.activeIngredient}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Strength</dt>
                  <dd className="text-right font-medium text-slate-900">{rec.strength}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Dosage form</dt>
                  <dd className="text-right font-medium text-slate-900">{rec.dosageForm}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 text-slate-500">Manufacturer</dt>
                  <dd className="max-w-[62%] text-right font-medium text-slate-900">
                    {rec.manufacturer}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-[11px] text-slate-500">Updated {rec.sourceUpdatedAt}</span>
              <button
                type="button"
                onClick={() => onSelectRecord(rec)}
                className="text-xs font-semibold text-brand-800 hover:underline"
              >
                Inspect in checker →
              </button>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No catalog entries match the current filter.
        </div>
      )}
    </section>
  );
}
