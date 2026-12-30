import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Flag,
  FlaskConical,
  Globe,
  Info,
  Loader2,
  Package,
  Pill,
  Printer
} from 'lucide-react';
import { DATASET_META } from '../data/medicines.js';
import { MEDICINE_GUIDES } from '../data/medicineGuides.js';
import { extractSearchCandidatesFromOcr } from '../utils/matchingEngine.js';
import { lookupExternalRegistries } from '../utils/onlineDrugApi.js';
import { SafetyBanner } from './SafetyBanner.jsx';
import { StatusBadge } from './StatusBadge.jsx';

function buildTextReport(result) {
  const lines = [
    '================================================================',
    'MEDSHIELD AI — MEDICINE IDENTIFICATION & LABEL SCREENING SUMMARY',
    '================================================================',
    `Scan ID:          ${result.scanId}`,
    `Date/Time:        ${new Date(result.timestamp).toLocaleString()}`,
    `Input Mode:       ${result.mode === 'scan' ? 'Packaging Photo / OCR' : 'Text Search'}`,
    `Rule Version:     ${result.ruleVersion}`,
    `Dataset Version:  ${DATASET_META.version} (Demo/Synthetic — non-official)`,
    '',
    `OVERALL STATUS:   ${result.overallLabel}`,
    `SUMMARY:          ${result.summaryMessage}`,
    ''
  ];

  if (result.warnings?.length) {
    lines.push('WARNINGS:');
    result.warnings.forEach((w) => lines.push(`  - ${w}`));
    lines.push('');
  }

  if (result.reasons?.length) {
    lines.push('REASONS / NOTES:');
    result.reasons.forEach((r) => lines.push(`  - ${r}`));
    lines.push('');
  }

  lines.push('POSSIBLE REFERENCE MATCHES:');
  if (!result.matches.length) {
    lines.push('  No matching entries found in the demonstration dataset.');
  } else {
    result.matches.forEach((m, i) => {
      lines.push(
        `  ${i + 1}. ${m.record.medicineName} [${m.record.id} | ${m.record.recordType}] — Text similarity: ${m.similarityScore}/100`
      );
      lines.push(`     Active Ingredient: ${m.record.activeIngredient}`);
      lines.push(`     Strength:          ${m.record.strength}`);
      lines.push(`     Dosage Form:       ${m.record.dosageForm}`);
      lines.push(`     Manufacturer:      ${m.record.manufacturer}`);
      lines.push(`     Pack Size:         ${m.record.packSize}`);
    });
  }

  lines.push('');
  lines.push('FIELD CHECKS:');
  result.fieldChecks.forEach((c) => {
    lines.push(`  - ${c.label}: [${c.status}] ${c.detail}`);
  });

  lines.push('');
  lines.push('IMPORTANT SAFETY NOTICE:');
  lines.push(
    'This report is informational only. Results may be uncertain or incomplete and cannot verify'
  );
  lines.push(
    'chemical composition or authenticity inside a sealed pack. Always verify with a pharmacist'
  );
  lines.push(
    'or qualified healthcare professional. No treatment or dosage changes are recommended.'
  );
  lines.push('================================================================');
  return lines.join('\n');
}

export function ResultsView({ result, onFlagReport, isAlreadyFlagged, onOpenGuide }) {
  const [expandedId, setExpandedId] = useState(result?.matches?.[0]?.record?.id || null);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineData, setOnlineData] = useState(null);

  const ocrCandidates = result?.extractedFields?.rawText
    ? extractSearchCandidatesFromOcr(result.extractedFields.rawText)
    : [];

  const lookupTerm =
    result?.matches?.[0]?.record?.activeIngredient?.split('(')[0]?.trim() ||
    result?.extractedFields?.medicineName ||
    result?.matches?.[0]?.record?.medicineName ||
    ocrCandidates[0] ||
    '';

  useEffect(() => {
    setExpandedId(result?.matches?.[0]?.record?.id || null);
    setOnlineData(null);

    // Automatically check online registries when local catalog has 0 matches!
    if (result && result.matches.length === 0 && lookupTerm) {
      let cancelled = false;
      setOnlineLoading(true);
      lookupExternalRegistries(lookupTerm).then((data) => {
        if (!cancelled) {
          setOnlineData(data);
          setOnlineLoading(false);
        }
      });
      return () => {
        cancelled = true;
      };
    }
    setOnlineLoading(false);
    return undefined;
  }, [result?.scanId]);

  if (!result) return null;

  async function handleCheckOnline() {
    if (!lookupTerm) return;
    setOnlineLoading(true);
    const data = await lookupExternalRegistries(lookupTerm);
    setOnlineData(data);
    setOnlineLoading(false);
  }

  function handleDownloadTxt() {
    const content = buildTextReport(result);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.scanId}-medshield-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section
      id="results-section"
      aria-live="polite"
      aria-label="Medicine identification results"
      className="scroll-mt-24 space-y-6 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-card print-card sm:p-7"
    >
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={result.overallStatus} customLabel={result.overallLabel} size="md" />
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              {result.mode === 'scan' ? 'Source: Photo / OCR' : 'Source: Name search'}
            </span>
            <span className="break-all font-mono text-xs text-slate-500">ID: {result.scanId}</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Identification &amp; Screening Summary
          </h2>
          <p className="max-w-2xl break-words text-sm leading-relaxed text-slate-700">
            {result.summaryMessage}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 no-print">
          {onFlagReport && (
            <button
              type="button"
              disabled={isAlreadyFlagged}
              onClick={() => onFlagReport(result)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                isAlreadyFlagged
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-amber-300 bg-white text-amber-900 hover:bg-amber-50'
              }`}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              {isAlreadyFlagged ? 'Flagged for Review' : 'Flag for Review'}
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download Summary
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print Report
          </button>
        </div>
      </div>

      {/* Prominent inline safety notice */}
      <SafetyBanner compact />

      {/* Warnings & Reasons */}
      {(result.warnings?.length > 0 || result.reasons?.length > 0) && (
        <div
          className={`grid grid-cols-1 gap-4 ${
            result.warnings?.length > 0 && result.reasons?.length > 0 ? 'md:grid-cols-2' : ''
          }`}
        >
          {result.warnings?.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4">
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Active Warnings
              </h3>
              <ul className="space-y-1.5 text-sm text-amber-950">
                {result.warnings.map((w, idx) => (
                  <li key={idx}>• {w}</li>
                ))}
              </ul>
            </div>
          )}

          {result.reasons?.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700">
                <Info className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                Why this status was shown
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {result.reasons.map((r, idx) => (
                  <li key={idx}>• {r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Possible Matches */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">
            Possible Matches ({result.matches.length})
          </h3>
          <p className="text-xs text-slate-500">
            Scores indicate text similarity against demo records — not a certified probability.
          </p>
        </div>

        {result.matches.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
            <p className="text-sm font-semibold text-slate-900">
              No matching records found in the demonstration catalog
            </p>
            <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-slate-600">
              Many genuine medicines are not included in this sample catalog. Try searching by the
              active ingredient name, check spelling, or ask a licensed pharmacist to verify the pack.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {result.matches.map((match, idx) => {
              const { record, similarityScore, fieldComparisons, hasMismatch } = match;
              const isExpanded = expandedId === record.id;
              return (
                <article
                  key={record.id}
                  className={`overflow-hidden rounded-xl border transition ${
                    hasMismatch
                      ? 'border-amber-300 bg-amber-50/20'
                      : idx === 0
                      ? 'border-brand-300 bg-brand-50/20'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-lg font-bold text-slate-900">{record.medicineName}</h4>
                          <StatusBadge status={record.recordType} />
                          {hasMismatch && (
                            <StatusBadge status="MISMATCH" customLabel="Check discrepancy" />
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          Reference ID: <span className="font-mono">{record.id}</span> · Updated:{' '}
                          {record.sourceUpdatedAt}
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-xs font-medium text-slate-500">Text similarity</p>
                        <p className="font-mono text-2xl font-bold leading-tight text-slate-900">
                          {similarityScore}
                          <span className="text-sm font-normal text-slate-500">/100</span>
                        </p>
                      </div>
                    </div>

                    {/* Key identifying details grid */}
                    <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200/80 pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                      <div className="rounded-lg bg-white p-3 ring-1 ring-slate-200/80">
                        <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                          <FlaskConical className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                          Active Ingredient
                        </dt>
                        <dd className="mt-1 font-semibold text-slate-900">
                          {record.activeIngredient}
                        </dd>
                      </div>

                      <div className="rounded-lg bg-white p-3 ring-1 ring-slate-200/80">
                        <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                          <Pill className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                          Strength
                        </dt>
                        <dd className="mt-1 font-semibold text-slate-900">{record.strength}</dd>
                      </div>

                      <div className="rounded-lg bg-white p-3 ring-1 ring-slate-200/80">
                        <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                          <Package className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                          Dosage Form
                        </dt>
                        <dd className="mt-1 font-semibold text-slate-900">{record.dosageForm}</dd>
                      </div>

                      <div className="rounded-lg bg-white p-3 ring-1 ring-slate-200/80">
                        <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                          <Building2 className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                          Manufacturer
                        </dt>
                        <dd className="mt-1 font-semibold text-slate-900">{record.manufacturer}</dd>
                      </div>
                    </dl>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <p>
                        <strong>Pack context:</strong> {record.packSize}
                        {record.referenceMrp !== null
                          ? ` · Sample MRP: ₹${record.referenceMrp.toFixed(2)} (indicative only)`
                          : ''}
                      </p>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : record.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1 font-semibold text-brand-800 hover:underline no-print"
                      >
                        {isExpanded ? 'Hide comparison details' : 'Show comparison details'}
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    {onOpenGuide &&
                      (() => {
                        const hay = `${record.medicineName} ${record.activeIngredient}`.toLowerCase();
                        const linkedGuide = MEDICINE_GUIDES.find((g) =>
                          g.matchKeywords.some((kw) => hay.includes(kw))
                        );
                        if (!linkedGuide) return null;
                        return (
                          <div className="mt-2.5 no-print">
                            <button
                              type="button"
                              onClick={() => onOpenGuide(linkedGuide.id)}
                              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800 ring-1 ring-blue-100 transition hover:bg-blue-100 sm:w-auto sm:justify-start sm:text-xs"
                            >
                              {`Read Plain-Language Medicine Guide (${linkedGuide.genericName.split('(')[0].trim()}) →`}
                            </button>
                          </div>
                        );
                      })()}

                    {isExpanded && (
                      <div className="mt-4 space-y-3 border-t border-slate-200/80 pt-4 text-xs">
                        <p className="text-slate-600">
                          <strong>Packaging notes:</strong> {record.identifyingMarks}
                        </p>
                        {record.aliases?.length > 0 && (
                          <p className="text-slate-600">
                            <strong>Other common labels:</strong> {record.aliases.join(', ')}
                          </p>
                        )}
                        {/* Mobile stacked comparison cards */}
                        <div className="space-y-2 md:hidden">
                          {fieldComparisons.map((fc, i) => (
                            <div
                              key={i}
                              className="rounded-lg border border-slate-200 bg-white p-3 text-sm"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-slate-900">{fc.field}</span>
                                <StatusBadge status={fc.status} />
                              </div>
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                {fc.detail}
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Desktop table */}
                        <div className="hidden overflow-x-auto rounded-lg border border-slate-200 bg-white md:block">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 text-slate-600">
                              <tr>
                                <th className="px-3 py-2 font-semibold">Compared Field</th>
                                <th className="px-3 py-2 font-semibold">Status</th>
                                <th className="px-3 py-2 font-semibold">Explanation</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {fieldComparisons.map((fc, i) => (
                                <tr key={i}>
                                  <td className="px-3 py-2 font-medium text-slate-800">{fc.field}</td>
                                  <td className="px-3 py-2">
                                    <StatusBadge status={fc.status} />
                                  </td>
                                  <td className="px-3 py-2 text-slate-600">{fc.detail}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Source: {record.sourceName} (Dataset {DATASET_META.version})
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Independent Field & Date Checks */}
      <div className="space-y-3 border-t border-slate-200 pt-5">
        <h3 className="text-base font-semibold text-slate-900">Label Format &amp; Date Checks</h3>

        {/* Mobile stacked check cards */}
        <div className="space-y-2.5 md:hidden">
          {result.fieldChecks.map((check) => (
            <div
              key={check.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">{check.label}</span>
                <StatusBadge status={check.status} />
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{check.detail}</p>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto rounded-xl border border-slate-200 md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Field</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {result.fieldChecks.map((check) => (
                <tr key={check.id}>
                  <td className="whitespace-nowrap px-4 py-2.5 font-medium text-slate-900">
                    {check.label}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <StatusBadge status={check.status} />
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">{check.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Online External Registry Lookup (openFDA + RxNorm + Global Web Reference) */}
      <div className="space-y-3 border-t border-slate-200 pt-5 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Globe className="h-4 w-4 text-blue-600" aria-hidden="true" />
              Global &amp; External Online Lookup
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Searches <strong>openFDA (US)</strong>, <strong>NIH RxNorm (US)</strong>, and{' '}
              <strong>Global Web Reference (Wikipedia)</strong> for international brands not in the
              local demo list. Informational only — always verify with a pharmacist.
            </p>
          </div>
          <button
            type="button"
            disabled={onlineLoading || !lookupTerm}
            onClick={handleCheckOnline}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-800 transition hover:bg-blue-100 disabled:opacity-60 sm:w-auto"
          >
            {onlineLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {onlineLoading
              ? 'Searching global sources…'
              : `Search Worldwide for "${lookupTerm.slice(0, 26)}"`}
          </button>
        </div>

        {onlineData && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap gap-2 text-xs">
              <span
                className={`rounded-full border px-2.5 py-0.5 font-medium ${
                  onlineData.openfda.ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                openFDA: {onlineData.openfda.detail}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 font-medium ${
                  onlineData.rxnorm.ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                RxNorm: {onlineData.rxnorm.detail}
              </span>
              {onlineData.global && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-medium ${
                    onlineData.global.ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  Global Web: {onlineData.global.detail}
                </span>
              )}
            </div>

            {onlineData.totalMatches === 0 ? (
              <p className="text-xs text-slate-600">
                No external matches returned for “{onlineData.queriedTerm}”. Try checking the exact
                generic ingredient name printed on the strip or ask a pharmacist.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {[
                  ...(onlineData.global?.matches || []),
                  ...(onlineData.openfda?.matches || []),
                  ...(onlineData.rxnorm?.matches || [])
                ].map((m, idx) => (
                  <div
                    key={`${m.externalId || m.name}-${idx}`}
                    className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-slate-900">{m.name}</p>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          m.badge === 'Global Web'
                            ? 'bg-purple-50 text-purple-800'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {m.badge || (m.source.includes('openFDA') ? 'openFDA' : 'RxNorm')}
                      </span>
                    </div>
                    {m.externalId && (
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">{m.externalId}</p>
                    )}
                    {m.description && (
                      <p className="mt-1.5 leading-relaxed text-slate-700">{m.description}</p>
                    )}
                    {m.activeIngredient && (
                      <p className="mt-1.5 text-slate-700">
                        <strong>Ingredient:</strong> {m.activeIngredient}
                      </p>
                    )}
                    {m.dosageForm && (
                      <p className="text-slate-700">
                        <strong>Form / Route:</strong> {m.dosageForm}
                      </p>
                    )}
                    {m.manufacturer && (
                      <p className="text-slate-700">
                        <strong>Manufacturer:</strong> {m.manufacturer}
                      </p>
                    )}
                    <p className="mt-1.5 text-[11px] text-slate-500">{m.note}</p>
                    {m.url && (
                      <a
                        href={m.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                      >
                        View source record
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Metadata footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-[11px] text-slate-500">
        <span>
          Checked: {new Date(result.timestamp).toLocaleString()} · Rules: {result.ruleVersion} ·
          Dataset: {DATASET_META.version}
        </span>
        <span>Visible packaging info only — no chemical analysis performed.</span>
      </div>
    </section>
  );
}
