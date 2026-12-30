import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Link2,
  Pill,
  Printer,
  Search,
  ShieldAlert,
  Thermometer,
  Utensils
} from 'lucide-react';
import {
  GUIDE_CONDITIONS,
  GUIDE_DISCLAIMER,
  MEDICINE_GUIDES
} from '../data/medicineGuides.js';

function AccordionSection({ id, title, subtitle, icon: Icon, iconColor, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section
      id={id}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <h2 className="m-0">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-slate-50"
        >
          <span className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconColor}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="block">
              <span className="block text-base font-bold text-slate-900">{title}</span>
              {subtitle && <span className="block text-xs font-normal text-slate-600">{subtitle}</span>}
            </span>
          </span>
          {open ? (
            <ChevronUp className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
          )}
        </button>
      </h2>

      {/* Always render content for print, toggle cleanly on screen */}
      <div className={`${open ? 'block' : 'hidden print:block'} border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-700`}>
        {children}
      </div>
    </section>
  );
}

function DisclaimerBar({ label = 'Educational disclaimer' }) {
  return (
    <aside
      aria-label={label}
      className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950 sm:text-sm"
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 sm:h-5 sm:w-5" aria-hidden="true" />
      <p>{GUIDE_DISCLAIMER}</p>
    </aside>
  );
}

function GuideDetail({ guide, onBack }) {
  const quickLinks = [
    { id: 'sec-purpose', label: 'Uses' },
    { id: 'sec-how', label: 'How to use' },
    { id: 'sec-common', label: 'Common effects' },
    { id: 'sec-serious', label: 'Urgent warnings' },
    { id: 'sec-warnings', label: 'Precautions' },
    { id: 'sec-interactions', label: 'Interactions' },
    { id: 'sec-storage', label: 'Storage' }
  ];

  return (
    <article className="space-y-5">
      {/* Top actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 no-print">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Medicine Guides
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print Leaflet
        </button>
      </div>

      {/* Top Disclaimer */}
      <DisclaimerBar label="Top educational disclaimer" />

      {/* Header Card — Medicine Name (generic + brand names) */}
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
            {guide.category}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            {guide.prescriptionType}
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {guide.genericName}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          <strong className="text-slate-800">Common brand names:</strong>{' '}
          {guide.brandNames.join(', ')}
        </p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
          {guide.shortSummary}
        </p>

        {/* Quick-jump section pills */}
        <nav
          aria-label="Jump to medicine information section"
          className="mt-5 flex gap-2 overflow-x-auto pb-1 no-print"
        >
          {quickLinks.map((lnk) => (
            <a
              key={lnk.id}
              href={`#${lnk.id}`}
              className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
            >
              {lnk.label}
            </a>
          ))}
        </nav>
      </header>

      {/* 1. Purpose / What it treats */}
      <section
        id="sec-purpose"
        className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-3 text-sm leading-relaxed text-slate-700 sm:text-base">
            <div>
              <h2 className="text-lg font-bold text-slate-900">What This Medicine Is Used For</h2>
              <p className="mt-1">{guide.purpose.intro}</p>
            </div>
            <ul className="space-y-1.5 text-sm">
              {guide.purpose.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 ring-1 ring-slate-200/80 sm:text-sm">
              <strong>Good to know:</strong> {guide.purpose.notFor}
            </p>
          </div>
        </div>
      </section>

      {/* 2. How to Use (At-a-glance strip + step-by-step) */}
      <section
        id="sec-how"
        className="scroll-mt-24 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Pill className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900">How to Use This Medicine</h2>
            <p className="text-xs text-slate-600 sm:text-sm">
              Always follow the printed label on your exact pack or your doctor’s instructions.
            </p>
          </div>
        </div>

        {/* 3-card At-a-Glance Strip */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200/80">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Pill className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              Dosage form
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">{guide.howToUse.form}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200/80">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Clock className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              Typical dosage note
            </p>
            <p className="mt-1.5 text-sm text-slate-800">{guide.howToUse.typicalDose}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200/80">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Utensils className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              Food &amp; timing
            </p>
            <p className="mt-1.5 text-sm text-slate-800">{guide.howToUse.foodTiming}</p>
          </div>
        </div>

        {/* Numbered step-by-step instructions */}
        <ol className="space-y-2.5 pt-1 text-sm text-slate-700">
          {guide.howToUse.steps.map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                {i + 1}
              </span>
              <span className="pt-0.5 leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Serious Side Effects — ALWAYS VISIBLE urgent red box */}
      <section
        id="sec-serious"
        aria-label="Serious side effects and when to seek urgent medical help"
        className="scroll-mt-24 rounded-2xl border border-rose-300 bg-rose-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <AlertOctagon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-2.5">
            <h2 className="text-lg font-bold text-rose-950">
              Serious Side Effects — When to Get Medical Help Right Away
            </h2>
            <p className="text-xs font-medium text-rose-900 sm:text-sm">
              Stop taking the medicine and seek emergency or urgent care if you notice any of these:
            </p>
            <ul className="space-y-2 text-sm leading-relaxed text-rose-950">
              {guide.seriousSideEffects.map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600" aria-hidden="true" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4–7. Scannable Expandable Accordions */}
      <div className="space-y-3">
        <AccordionSection
          id="sec-common"
          title="Common Side Effects"
          subtitle="Usually mild effects that may happen while taking this medicine"
          icon={AlertTriangle}
          iconColor="bg-amber-50 text-amber-700"
          defaultOpen
        >
          <ul className="space-y-1.5">
            {guide.commonSideEffects.map((eff, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                <span>{eff}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-600">
            If a mild side effect bothers you or does not go away, talk to a doctor or pharmacist.
          </p>
        </AccordionSection>

        <AccordionSection
          id="sec-warnings"
          title="Warnings & Precautions"
          subtitle="Pregnancy, children, older adults, and health conditions to check first"
          icon={ShieldAlert}
          iconColor="bg-purple-50 text-purple-700"
          defaultOpen
        >
          <ul className="space-y-2.5">
            {guide.warnings.map((w, i) => (
              <li key={i} className="rounded-xl bg-slate-50 px-3.5 py-2.5 ring-1 ring-slate-200/80">
                <span className="font-semibold text-slate-900">{w.group}:</span>{' '}
                <span>{w.note}</span>
              </li>
            ))}
          </ul>
        </AccordionSection>

        <AccordionSection
          id="sec-interactions"
          title="Drug Interactions"
          subtitle="Other medicines, supplements, or drinks to check before combining"
          icon={Link2}
          iconColor="bg-sky-50 text-sky-700"
        >
          <ul className="space-y-2">
            {guide.interactions.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-600">
            Always share a full list of your prescription drugs, OTC pills, vitamins, and herbal
            products with your pharmacist.
          </p>
        </AccordionSection>

        <AccordionSection
          id="sec-storage"
          title="Storage Instructions"
          subtitle="How to store this medicine safely at home"
          icon={Thermometer}
          iconColor="bg-teal-50 text-teal-700"
        >
          <ul className="space-y-1.5">
            {guide.storage.map((st, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" aria-hidden="true" />
                <span>{st}</span>
              </li>
            ))}
          </ul>
        </AccordionSection>
      </div>

      {/* Bottom Disclaimer & review date */}
      <DisclaimerBar label="Bottom educational disclaimer" />
      <p className="text-center text-xs text-slate-500">
        Educational summary last reviewed: {guide.lastReviewed}. Always read the leaflet inside your
        medicine package.
      </p>
    </article>
  );
}

export function MedicineInfoView({ selectedGuideId, onSelectGuideId }) {
  const [query, setQuery] = useState('');
  const [condition, setCondition] = useState('All conditions');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [selectedGuideId]);

  const selectedGuide = useMemo(
    () => MEDICINE_GUIDES.find((g) => g.id === selectedGuideId) || null,
    [selectedGuideId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MEDICINE_GUIDES.filter((g) => {
      if (condition !== 'All conditions' && g.category !== condition) return false;
      if (!q) return true;
      const hay = [
        g.genericName,
        ...g.brandNames,
        g.category,
        g.shortSummary,
        g.purpose.intro,
        ...g.purpose.bullets,
        ...g.matchKeywords
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, condition]);

  if (selectedGuide) {
    return (
      <GuideDetail
        guide={selectedGuide}
        onBack={() => {
          onSelectGuideId(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <section aria-label="Medicine information guides" className="space-y-5">
      <DisclaimerBar />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600">
          Plain-Language Guides
        </p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold text-slate-900">
          <BookOpen className="h-6 w-6 text-blue-600" aria-hidden="true" />
          Medicine Information Library
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Search by <strong>medicine name</strong> (generic or brand) or{' '}
          <strong>health condition</strong> (like fever, acidity, allergy, or blood pressure) for
          easy-to-read safety and usage summaries.
        </p>

        {/* Search + Condition Filter Chips */}
        <div className="mt-5 space-y-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="guide-search" className="sr-only">
              Search medicines by name or condition
            </label>
            <input
              id="guide-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or condition (e.g., Paracetamol, Dolo, heartburn, allergy, diabetes)..."
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by condition">
            {GUIDE_CONDITIONS.map((cond) => {
              const active = condition === cond;
              return (
                <button
                  key={cond}
                  type="button"
                  onClick={() => setCondition(cond)}
                  aria-pressed={active}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  {cond}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((g) => (
          <article
            key={g.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-100">
                  {g.category}
                </span>
                <span className="text-[11px] font-medium text-slate-500">{g.dosageForm.split(',')[0]}</span>
              </div>
              <h2 className="mt-2.5 text-lg font-bold text-slate-900">{g.genericName}</h2>
              <p className="mt-0.5 text-xs text-slate-600">
                <strong>Brands:</strong> {g.brandNames.join(', ')}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{g.shortSummary}</p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-[11px] text-slate-500">{g.prescriptionType}</span>
              <button
                type="button"
                onClick={() => {
                  onSelectGuideId(g.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                Read Guide →
              </button>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No guides matched “{query}”. Try searching by symptom (like <em>fever</em>,{' '}
          <em>acidity</em>, or <em>allergy</em>) or clearing the condition filter.
        </div>
      )}
    </section>
  );
}
