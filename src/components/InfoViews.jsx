import React from 'react';
import {
  BookOpen,
  Camera,
  CheckCircle2,
  Database,
  Flag,
  Info,
  ScanText,
  ShieldAlert,
  Trash2
} from 'lucide-react';
import { DATASET_META } from '../data/medicines.js';
import { StatusBadge } from './StatusBadge.jsx';

export function HowItWorksView() {
  const steps = [
    {
      step: '01',
      icon: Camera,
      title: 'Image Capture or Medicine Search',
      desc: 'Upload a clear JPG/PNG/WebP photo of a strip, bottle, or carton—or search directly by brand name or active ingredient. Images are checked for resolution, blur, brightness, and foil glare.'
    },
    {
      step: '02',
      icon: ScanText,
      title: 'Image Preprocessing & OCR Extraction',
      desc: 'A contrast-stretched grayscale copy is prepared for Tesseract.js OCR while preserving the original color image. Key label fields (name, manufacturer, batch no., MFG/EXP dates, licence no., MRP) are parsed conservatively.'
    },
    {
      step: '03',
      icon: Database,
      title: 'Reference Lookup & Format Validation',
      desc: 'Extracted fields are matched against the demonstration medicine catalog using fuzzy string similarity for names and stricter checks for batch numbers, licence patterns, and date consistency.'
    },
    {
      step: '04',
      icon: CheckCircle2,
      title: 'Explainable Screening Summary',
      desc: 'Evidence is displayed separately with icon + text badges. Missing database records are marked Unverified rather than counterfeit, and unreadable fields are never guessed.'
    }
  ];

  return (
    <section aria-label="How MedShield AI works" className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600">
          Workflow Overview
        </p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold text-slate-900">
          <BookOpen className="h-6 w-6 text-blue-600" aria-hidden="true" />
          How It Works
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          MedShield AI combines image quality checks, Optical Character Recognition (OCR),
          approximate string matching, and rule-based date/format validation into a transparent
          first-level screening workflow.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <article
              key={s.step}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-bold text-slate-400">STEP {s.step}</span>
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-900">{s.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.desc}</p>
            </article>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs leading-relaxed text-slate-600">
        <strong className="text-slate-900">Prototype note:</strong> The project report also
        proposes a transfer-learning CNN classifier (e.g., MobileNetV2) trained on a verified
        genuine/counterfeit packaging dataset. Because no trained CNN checkpoint or verified
        dataset is bundled in this workspace, this web build focuses on the working client-side
        image-quality, OCR, matching, and validation modules.
      </div>
    </section>
  );
}

export function SafetyLimitationsView() {
  const limits = [
    {
      title: 'Visible packaging evidence only',
      detail:
        'A photograph cannot test active ingredients, dosage strength inside the tablet/liquid, contamination, storage history, or whether a genuine pack was refilled.'
    },
    {
      title: 'Demonstration reference dataset',
      detail: `${DATASET_META.disclaimer} A missing record always returns "Unverified" and must never be treated as proof that a product is counterfeit.`
    },
    {
      title: 'OCR & image-quality sensitivity',
      detail:
        'Glare on foil strips, blur, poor lighting, curved surfaces, and tiny stamped/inkjet batch codes can cause missing or misread characters. Always review extracted text against the pack.'
    },
    {
      title: 'Not medical advice or certification',
      detail:
        'This tool does not diagnose, certify safety, issue legal determinations, or recommend treatment or dosage changes. Confirm any concern with a pharmacist, physician, manufacturer, or regulator.'
    }
  ];

  return (
    <section aria-label="Safety and limitations" className="space-y-6">
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 shadow-sm">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-800">
          Safety First
        </p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold text-amber-950">
          <ShieldAlert className="h-6 w-6 text-amber-700" aria-hidden="true" />
          Safety &amp; Limitations
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-amber-900">
          Automated screening is preliminary only. Results may be uncertain or incomplete and must
          always be verified with a licensed pharmacist or other qualified healthcare professional.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {limits.map((item) => (
          <article
            key={item.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function AboutProjectView() {
  return (
    <section aria-label="About the project" className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600">
          Final-Year AI / ML Project
        </p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Info className="h-6 w-6 shrink-0 text-blue-600" aria-hidden="true" />
          Medicine Detection Using Computer Vision and OCR Technology
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
          An intelligent system designed to detect and identify medicine packaging (strips, boxes,
          and bottles) as well as loose tablets and capsules from digital images using computer
          vision, deep learning, and Optical Character Recognition (OCR). Intended strictly as a
          research and educational prototype—not a replacement for professional medicine
          verification.
        </p>

        <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-200 pt-5 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Project Lead
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">Sarangi Milind Patil</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Team Members
            </dt>
            <dd className="mt-1 font-medium text-slate-800">
              Dipiksha Mahendra Gole, Siddhi Santosh Pagdhare
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Project Guide (Assistant Professor)
            </dt>
            <dd className="mt-1 text-slate-700">To be assigned</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Domain &amp; Planned Desktop Stack
            </dt>
            <dd className="mt-1 text-slate-800">
              AI/ML · Computer Vision · OCR · Python · PySide6 · SQLite
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Core Objectives
            </dt>
            <dd className="mt-1.5 space-y-1 text-slate-700">
              <p>
                <strong>1.</strong> Identify medicine packaging (strips, boxes, and bottles) using
                Computer Vision (YOLO + OpenCV) and OCR (PaddleOCR / EasyOCR / Tesseract / TrOCR).
              </p>
              <p>
                <strong>2.</strong> Detect and retrieve possible medicine matches for loose tablets
                and capsules using Deep Learning (MobileNetV3 / Siamese Metric Learning).
              </p>
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="text-base font-bold text-slate-900">Project Abstract</h2>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          The proposed project, <em>Medicine Detection Using Computer Vision and OCR Technology</em>,
          aims to develop an intelligent desktop application capable of detecting and identifying
          medicine packaging, tablets, and capsules from digital images. The system integrates
          computer vision, deep learning, and Optical Character Recognition (OCR) techniques to
          process medicine images and extract relevant information. Object detection models such as
          YOLO are used to locate medicine objects, while image classification and similarity-based
          recognition techniques are used to identify potential pill matches. OCR technologies such
          as PaddleOCR or EasyOCR extract printed information, including medicine names,
          composition, strength, and manufacturer details. The extracted information is matched
          against a structured medicine database to retrieve corresponding medicine records.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600">
        <strong>Demo Dataset Version:</strong>{' '}
        <span className="font-mono">{DATASET_META.version}</span> (14 demo records + 4 synthetic
        test records for interface testing only).
      </div>
    </section>
  );
}

export function DatasetsResearchView() {
  const datasets = [
    {
      name: 'NIH / NLM C3PI (RxIMAGE)',
      type: 'Loose Pills (Archived Research)',
      details:
        '~4,000 controlled reference pill images and ~133,000 consumer-grade pill images for visual recognition research (historical dataset, not a current drug catalogue).',
      priority: 'Very High',
      url: 'https://datahub.hhs.gov/NIH/Computational-Photography-Project-for-Pill-Identif/5vhs-kfa6'
    },
    {
      name: 'ePillID Benchmark',
      type: 'Fine-Grained Pill Recognition',
      details:
        '~13,000 images across 4,092 pill types with front/back appearance classes for low-shot metric learning.',
      priority: 'Very High',
      url: 'https://github.com/usuyama/ePillID-benchmark'
    },
    {
      name: 'Kaggle Packaging, Pills & Prescription OCR',
      type: 'Packaging / OCR / Detection',
      details:
        'Pharmaceutical Drugs & Vitamins Synthetic Images, Drug Detection Dataset (7 Classes, YOLO), Synthetic Medical Prescription OCR (2,000 images), and Noisy Medical Document Images.',
      priority: 'Medium–High',
      url: 'https://www.kaggle.com/datasets'
    },
    {
      name: 'Roboflow Universe',
      type: 'Annotated Packaging Datasets',
      details:
        'Community-labeled medicine strip, pill detection, and medicine box datasets exportable to YOLO, COCO, or Pascal VOC formats.',
      priority: 'High',
      url: 'https://universe.roboflow.com/search?q=medicine+strip'
    }
  ];

  const apis = [
    {
      name: 'RxNorm / RxNav API (NIH)',
      role: 'Normalizes drug names and maps brand names to generic equivalents.',
      url: 'https://rxnav.nlm.nih.gov/'
    },
    {
      name: 'openFDA API',
      role: 'Free REST API providing US Structured Product Labeling (SPL), active ingredients, warnings, and NDC data.',
      url: 'https://open.fda.gov/apis/drug/'
    },
    {
      name: 'DailyMed (NLM)',
      role: 'Detailed US drug labeling and package information.',
      url: 'https://dailymed.nlm.nih.gov/dailymed/'
    },
    {
      name: 'CDSCO (India)',
      role: 'Indian regulatory drug notices and reference context (use a verified Indian catalogue for local brands).',
      url: 'https://cdsco.gov.in/'
    }
  ];

  const ocrEngines = [
    { engine: 'PaddleOCR', use: 'Printed medicine packaging (curved bottles, shiny blister packs, boxes)' },
    { engine: 'EasyOCR', use: 'General printed text on labels and strips' },
    { engine: 'Tesseract OCR', use: 'Lightweight baseline for clean, flat text (used in this browser demo via Tesseract.js)' },
    { engine: 'TrOCR (Hugging Face)', use: 'Experimental transformer-based OCR for handwritten prescriptions' }
  ];

  const papers = [
    {
      title: 'ePillID Dataset: A Low-Shot Fine-Grained Benchmark for Pill Identification',
      meta: 'Usuyama et al., CVPR Workshops 2020 — image similarity & metric learning',
      url: 'https://openaccess.thecvf.com/content_CVPRW_2020/papers/w54/Usuyama_ePillID_Dataset_A_Low-Shot_Fine-Grained_Benchmark_for_Pill_Identification_CVPRW_2020_paper.pdf'
    },
    {
      title: 'The National Library of Medicine Pill Image Recognition Challenge',
      meta: 'NIH / NLM (PMC5973812) — benchmarks, evaluation metrics & failure cases',
      url: 'https://www.govinfo.gov/content/pkg/FR-2018-06-07/pdf/2018-12177.pdf'
    },
    {
      title: 'A Hybrid Framework for Pill Identification Using CNN and OCR',
      meta: 'Springer (2026) — verify publication details and methodology before formal citation',
      url: 'https://link.springer.com/article/10.1007/s44163-026-01405-x'
    },
    {
      title: 'GitHub Reference: David-Magdy/OCR-For-Medical-Prescriptions',
      meta: 'Two-stage pipeline combining YOLO text detection, TrOCR recognition & SymSpell correction',
      url: 'https://github.com/David-Magdy/OCR-For-Medical-Prescriptions'
    }
  ];

  return (
    <section aria-label="Datasets, drug APIs, models, and research references" className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600">
          Project Preparation Guide
        </p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Database className="h-6 w-6 text-blue-600" aria-hidden="true" />
          Datasets, Drug Databases &amp; Research References
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Curated training/testing datasets, reference APIs, computer-vision &amp; OCR engine
          options, and research literature for{' '}
          <strong>Medicine Detection Using Computer Vision and OCR Technology</strong>.
        </p>
      </div>

      {/* Datasets */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">1. Datasets (Training &amp; Testing)</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {datasets.map((d) => (
            <article
              key={d.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{d.name}</h3>
                  <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-100">
                    {d.priority}
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-slate-500">{d.type}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{d.details}</p>
              </div>
              <a
                href={d.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex text-xs font-semibold text-blue-600 hover:underline"
              >
                Open source reference ↗
              </a>
            </article>
          ))}
        </div>
      </div>

      {/* Drug APIs */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">2. Drug Databases &amp; APIs</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {apis.map((api) => (
            <div key={api.name} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">{api.name}</h3>
                <a
                  href={api.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-xs font-semibold text-blue-600 hover:underline"
                >
                  Link ↗
                </a>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{api.role}</p>
            </div>
          ))}
        </div>
      </div>

      {/* OCR Engine Comparison */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <h2 className="text-base font-bold text-slate-900">
          3. OCR Engine Comparison &amp; CV Models Roadmap
        </h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-2.5 font-semibold">OCR Engine</th>
                <th className="px-4 py-2.5 font-semibold">Recommended Application</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ocrEngines.map((row) => (
                <tr key={row.engine}>
                  <td className="whitespace-nowrap px-4 py-2.5 font-semibold text-slate-900">
                    {row.engine}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{row.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-600">
          <strong>Planned CV / ML Stack:</strong> Ultralytics YOLO (detection &amp; text
          localization), OpenCV (resizing, denoising, CLAHE, adaptive thresholding, perspective
          correction), MobileNetV3 (lightweight classification), Siamese / Metric Learning Networks
          (top-K pill similarity), and SymSpell / RapidFuzz (fuzzy text correction).
        </p>
      </div>

      {/* Research Papers */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <h2 className="text-base font-bold text-slate-900">4. Research Papers &amp; Code References</h2>
        <ul className="mt-3 divide-y divide-slate-100">
          {papers.map((p) => (
            <li key={p.title} className="py-3">
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-blue-700 hover:underline"
              >
                {p.title} ↗
              </a>
              <p className="mt-0.5 text-xs text-slate-600">{p.meta}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AdminReportsView({ reports, recordsCount, onUpdateStatus, onDeleteReport }) {
  const openCount = reports.filter((r) => r.status === 'Pending Review').length;

  return (
    <section aria-label="Admin dashboard and flagged reports" className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600">
          Review Queue (Local Demo)
        </p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Flag className="h-6 w-6 text-blue-600" aria-hidden="true" />
          Admin Dashboard &amp; Suspected-Product Reports
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Unverified user reports are stored locally on this device for demonstration. Never treat
          an unverified submission as confirmed counterfeiting without independent investigation.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/80">
            <p className="text-xs font-medium text-slate-500">Reference Entries</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900">{recordsCount}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/80">
            <p className="text-xs font-medium text-slate-500">Submitted Reports</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900">{reports.length}</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200">
            <p className="text-xs font-medium text-amber-800">Pending Review</p>
            <p className="mt-1 font-mono text-2xl font-bold text-amber-950">{openCount}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
        <h2 className="text-base font-bold text-slate-900">Flagged Scans</h2>
        {reports.length === 0 ? (
          <div className="mt-4 rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-600">
            No suspected-product reports yet. Use <strong>Flag for Review</strong> on any scan
            result to add an entry to this queue.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {reports.map((rep) => (
              <div
                key={rep.reportId}
                className="flex flex-wrap items-start justify-between gap-4 py-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">{rep.medicineLabel}</span>
                    <StatusBadge
                      status={rep.status === 'Reviewed' ? 'VALID' : 'WARNING'}
                      customLabel={rep.status}
                    />
                  </div>
                  <p className="text-xs text-slate-600">
                    <strong>Note:</strong> {rep.reason}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Report <span className="font-mono">{rep.reportId}</span> · Scan{' '}
                    <span className="font-mono">{rep.scanId}</span> · {rep.submittedBy} ·{' '}
                    {new Date(rep.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStatus(
                        rep.reportId,
                        rep.status === 'Reviewed' ? 'Pending Review' : 'Reviewed'
                      )
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-700"
                  >
                    {rep.status === 'Reviewed' ? 'Reopen' : 'Mark Reviewed'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReport(rep.reportId)}
                    aria-label={`Delete report ${rep.reportId}`}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-rose-300 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
