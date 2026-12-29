import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Search, Sparkles } from 'lucide-react';
import { DOSAGE_FORMS } from '../data/medicines.js';

const QUICK_EXAMPLES = [
  { label: 'Dolo-650', fields: { medicineName: 'Dolo-650', strength: '650 mg', dosageForm: 'Tablet' } },
  { label: 'Paracetamol (ingredient)', fields: { medicineName: 'Paracetamol' } },
  { label: 'Typo test: "Azithrl"', fields: { medicineName: 'Azithrl' } },
  { label: 'Pan-40 + batch', fields: { medicineName: 'Pan-40', manufacturer: 'Alkem', batchNumber: 'AK40P2026', expDate: '2027-08' } },
  { label: 'SYN-003 (expired test)', fields: { medicineName: 'Example Capsule C', batchNumber: 'DEMO-C003', mfgDate: '2024-02', expDate: '2026-01' } },
  { label: 'Date error test', fields: { medicineName: 'Omez 20', mfgDate: '2027-06', expDate: '2026-01' } }
];

const INITIAL_FIELDS = {
  medicineName: '',
  strength: '',
  dosageForm: '',
  manufacturer: '',
  batchNumber: '',
  mfgDate: '',
  expDate: '',
  licenceNumber: ''
};

export function SearchPanel({ records, onSubmitSearch }) {
  const [fields, setFields] = useState(INITIAL_FIELDS);
  const [formFilter, setFormFilter] = useState('All forms');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const suggestions = useMemo(() => {
    const q = fields.medicineName.trim().toLowerCase();
    if (q.length < 2) return [];
    return records
      .filter((r) => {
        const hay = [r.medicineName, r.activeIngredient, ...(r.aliases || [])]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 5);
  }, [fields.medicineName, records]);

  function updateField(key, value) {
    setErrorMsg('');
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const hasInput =
      fields.medicineName.trim() ||
      fields.manufacturer.trim() ||
      fields.batchNumber.trim();
    if (!hasInput) {
      setErrorMsg('Please enter a medicine name, active ingredient, manufacturer, or batch number.');
      return;
    }
    setShowSuggestions(false);
    onSubmitSearch(fields, { dosageFormFilter: formFilter, mode: 'search' });
  }

  function handleReset() {
    setFields(INITIAL_FIELDS);
    setFormFilter('All forms');
    setErrorMsg('');
    setShowSuggestions(false);
  }

  function applyExample(example) {
    const next = { ...INITIAL_FIELDS, ...example.fields };
    setFields(next);
    setFormFilter('All forms');
    setErrorMsg('');
    if (example.fields.batchNumber || example.fields.mfgDate || example.fields.expDate) {
      setShowAdvanced(true);
    }
    onSubmitSearch(next, { dosageFormFilter: 'All forms', mode: 'search' });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="space-y-2">
        <label
          htmlFor="medicine-name-input"
          className="block text-sm font-semibold text-slate-900"
        >
          Medicine brand name or active ingredient
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="medicine-name-input"
            type="text"
            value={fields.medicineName}
            onChange={(e) => {
              updateField('medicineName', e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
            placeholder="e.g., Dolo-650, Paracetamol, Pan-40, Augmentin..."
            autoComplete="off"
            aria-describedby="medicine-name-hint"
            className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-11 pr-4 text-base text-slate-900 shadow-sm transition placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
          {showSuggestions && suggestions.length > 0 && (
            <ul
              role="listbox"
              aria-label="Matching suggestions"
              className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-elevated"
            >
              {suggestions.map((rec) => (
                <li key={rec.id} role="option">
                  <button
                    type="button"
                    onMouseDown={() => {
                      const next = {
                        ...fields,
                        medicineName: rec.medicineName,
                        strength: fields.strength || rec.strength
                      };
                      setFields(next);
                      setShowSuggestions(false);
                      onSubmitSearch(next, { dosageFormFilter: formFilter, mode: 'search' });
                    }}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-brand-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{rec.medicineName}</p>
                      <p className="truncate text-xs text-slate-600">
                        {rec.activeIngredient} · {rec.strength}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {rec.dosageForm}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p id="medicine-name-hint" className="text-xs text-slate-600">
          Fuzzy matching tolerates minor spelling mistakes (for example, OCR confusions like “0” vs “O”).
        </p>
      </div>

      {/* Filter row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dosage-form-filter"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Dosage form filter
          </label>
          <select
            id="dosage-form-filter"
            value={formFilter}
            onChange={(e) => setFormFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            {DOSAGE_FORMS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="strength-input"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Strength on label (optional)
          </label>
          <input
            id="strength-input"
            type="text"
            value={fields.strength}
            onChange={(e) => updateField('strength', e.target.value)}
            placeholder="e.g., 500 mg, 650 mg, 40 mg"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
      </div>

      {/* Collapsible label details for verification */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          aria-expanded={showAdvanced}
          className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-slate-800 hover:text-brand-800"
        >
          <span>Add label details to cross-check (optional: manufacturer, batch, dates, licence)</span>
          {showAdvanced ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {showAdvanced && (
          <div className="grid grid-cols-1 gap-3.5 border-t border-slate-200 px-4 py-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mfr-input" className="mb-1 block text-xs font-medium text-slate-700">
                Manufacturer
              </label>
              <input
                id="mfr-input"
                type="text"
                value={fields.manufacturer}
                onChange={(e) => updateField('manufacturer', e.target.value)}
                placeholder="e.g., Micro Labs Limited"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="batch-input" className="mb-1 block text-xs font-medium text-slate-700">
                Batch / Lot number
              </label>
              <input
                id="batch-input"
                type="text"
                value={fields.batchNumber}
                onChange={(e) => updateField('batchNumber', e.target.value)}
                placeholder="e.g., DL26A0451"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="mfg-input" className="mb-1 block text-xs font-medium text-slate-700">
                Manufacturing date (MFG)
              </label>
              <input
                id="mfg-input"
                type="text"
                value={fields.mfgDate}
                onChange={(e) => updateField('mfgDate', e.target.value)}
                placeholder="e.g., 2025-04 or 04/2025"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="exp-input" className="mb-1 block text-xs font-medium text-slate-700">
                Expiry date (EXP)
              </label>
              <input
                id="exp-input"
                type="text"
                value={fields.expDate}
                onChange={(e) => updateField('expDate', e.target.value)}
                placeholder="e.g., 2027-12 or DEC 2027"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="lic-input" className="mb-1 block text-xs font-medium text-slate-700">
                Manufacturing licence number (Mfg. Lic. No.)
              </label>
              <input
                id="lic-input"
                type="text"
                value={fields.licenceNumber}
                onChange={(e) => updateField('licenceNumber', e.target.value)}
                placeholder="e.g., MNB/20/1024"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm text-rose-800">
          {errorMsg}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800 active:scale-[0.99]"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          Identify Medicine
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Clear
        </button>
      </div>

      {/* Quick examples for easy testing */}
      <div className="border-t border-slate-200 pt-4">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-600">
          <Sparkles className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
          <span>Try an example lookup:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => applyExample(ex)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-900"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
