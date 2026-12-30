import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Info,
  ShieldAlert,
  XCircle
} from 'lucide-react';

const CONFIG = {
  // Overall screening statuses
  MATCH_REVIEW_REQUIRED: {
    icon: CheckCircle2,
    label: 'Possible Match — Verify',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  SUSPICIOUS_CHECK_REQUIRED: {
    icon: AlertTriangle,
    label: 'Discrepancy — Review Required',
    className: 'bg-amber-50 text-amber-900 border-amber-300'
  },
  UNVERIFIED: {
    icon: HelpCircle,
    label: 'No Match Found (Unverified)',
    className: 'bg-slate-100 text-slate-800 border-slate-300'
  },
  INSUFFICIENT_EVIDENCE: {
    icon: Info,
    label: 'Insufficient Information',
    className: 'bg-sky-50 text-sky-900 border-sky-200'
  },

  // Field-level statuses
  'EXACT MATCH': {
    icon: CheckCircle2,
    label: 'Exact match',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  'PROBABLE MATCH': {
    icon: Info,
    label: 'Probable match',
    className: 'bg-sky-50 text-sky-800 border-sky-200'
  },
  'LOW MATCH': {
    icon: HelpCircle,
    label: 'Low match',
    className: 'bg-slate-100 text-slate-700 border-slate-200'
  },
  VALID: {
    icon: CheckCircle2,
    label: 'Valid format',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  WARNING: {
    icon: AlertTriangle,
    label: 'Warning',
    className: 'bg-amber-50 text-amber-900 border-amber-300'
  },
  INVALID: {
    icon: XCircle,
    label: 'Inconsistent',
    className: 'bg-rose-50 text-rose-800 border-rose-200'
  },
  MISMATCH: {
    icon: ShieldAlert,
    label: 'Mismatch',
    className: 'bg-rose-50 text-rose-800 border-rose-200'
  },
  AMBIGUOUS: {
    icon: HelpCircle,
    label: 'Ambiguous',
    className: 'bg-amber-50 text-amber-900 border-amber-200'
  },
  MISSING: {
    icon: HelpCircle,
    label: 'Not detected',
    className: 'bg-slate-100 text-slate-700 border-slate-300'
  },

  // Record type badges
  demo: {
    icon: Info,
    label: 'Demo record',
    className: 'bg-brand-50 text-brand-800 border-brand-200'
  },
  synthetic: {
    icon: Info,
    label: 'Synthetic test',
    className: 'bg-purple-50 text-purple-800 border-purple-200'
  }
};

export function StatusBadge({ status, customLabel, size = 'sm' }) {
  const cfg = CONFIG[status] || {
    icon: Info,
    label: status || 'Unknown',
    className: 'bg-slate-100 text-slate-700 border-slate-300'
  };
  const Icon = cfg.icon;
  const sizeClass =
    size === 'md'
      ? 'px-3 py-1.5 text-xs sm:text-sm font-semibold gap-2 max-w-full leading-snug'
      : 'px-2.5 py-0.5 text-xs font-medium gap-1.5 max-w-full leading-snug';
  const iconClass = size === 'md' ? 'w-4 h-4 shrink-0' : 'w-3.5 h-3.5 shrink-0';

  return (
    <span
      className={`inline-flex items-center rounded-full border ${sizeClass} ${cfg.className} break-words`}
    >
      <Icon className={iconClass} aria-hidden="true" />
      <span>{customLabel || cfg.label}</span>
    </span>
  );
}
