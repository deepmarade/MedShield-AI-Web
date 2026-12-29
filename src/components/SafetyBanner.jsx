import React from 'react';
import { ShieldAlert } from 'lucide-react';

export function SafetyBanner({ compact = false }) {
  if (compact) {
    return (
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50/90 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950"
      >
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Informational screening only.</strong> Results may be uncertain or incomplete and{' '}
          <strong>must be verified with a pharmacist or qualified healthcare professional</strong>.
          This tool does <strong>not</strong> verify chemical contents or recommend treatment or
          dosage changes.
        </p>
      </div>
    );
  }

  return (
    <aside
      aria-label="Important safety notice"
      className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-sm text-amber-950 shadow-sm sm:px-5"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="space-y-1 leading-relaxed">
          <p className="font-semibold text-amber-950">
            Important Safety Notice — Verify With a Pharmacist
          </p>
          <p className="text-amber-900">
            MedShield AI provides <strong>informational lookup and label-screening only</strong>.
            Matches and OCR readings may be uncertain or incomplete, and this website cannot verify
            the chemical composition or safety inside a sealed pack. Always{' '}
            <strong>confirm medicine identity with a pharmacist or qualified healthcare professional</strong>{' '}
            before use. This tool does <strong>not</strong> provide medical advice, diagnosis,
            treatment recommendations, or dosage changes.
          </p>
        </div>
      </div>
    </aside>
  );
}
