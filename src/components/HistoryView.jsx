import React from 'react';
import { Clock, Eye, Trash2 } from 'lucide-react';
import { StatusBadge } from './StatusBadge.jsx';

export function HistoryView({ history, onSelectHistoryItem, onDeleteItem, onClearAll }) {
  return (
    <section
      aria-label="Local lookup history"
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Clock className="h-5 w-5 text-brand-700" aria-hidden="true" />
            Recent Lookups (Stored Locally)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Privacy note: Lookups stay inside your browser’s local storage on this device. No raw
            photos or personal details are saved or sent to any server.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear All History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-600">
          No lookups recorded yet. Search for a medicine or scan a packaging label to see results here.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {history.map((item) => {
            const topName =
              item.matches?.[0]?.record?.medicineName ||
              item.extractedFields?.medicineName ||
              'Unmatched query';
            return (
              <div
                key={item.scanId}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">{topName}</span>
                    <StatusBadge status={item.overallStatus} customLabel={item.overallLabel} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {new Date(item.timestamp).toLocaleString()} ·{' '}
                    {item.mode === 'scan' ? 'Photo / OCR scan' : 'Name search'} ·{' '}
                    <span className="font-mono">{item.scanId}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectHistoryItem(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-800"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.scanId)}
                    aria-label={`Delete lookup ${item.scanId}`}
                    className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-rose-300 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
