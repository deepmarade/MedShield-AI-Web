import React, { useEffect, useState } from 'react';
import {
  Camera,
  Menu,
  Search,
  Server,
  Stethoscope
} from 'lucide-react';
import { MEDICINE_RECORDS } from './data/medicines.js';
import { evaluateMedicineQuery } from './utils/matchingEngine.js';
import { clearSession, ensureDemoUser, getActiveSession } from './utils/auth.js';
import { HomeLoginScreen } from './components/HomeLoginScreen.jsx';
import { WorkspaceSidebar } from './components/WorkspaceSidebar.jsx';
import { SafetyBanner } from './components/SafetyBanner.jsx';
import { SearchPanel } from './components/SearchPanel.jsx';
import { LiveMedicineSearch } from './components/LiveMedicineSearch.jsx';
import { PhotoScanPanel } from './components/PhotoScanPanel.jsx';
import { ResultsView } from './components/ResultsView.jsx';
import { CatalogView } from './components/CatalogView.jsx';
import { HistoryView } from './components/HistoryView.jsx';
import { MedicineInfoView } from './components/MedicineInfoView.jsx';
import {
  AboutProjectView,
  AdminReportsView,
  DatasetsResearchView,
  HowItWorksView,
  SafetyLimitationsView
} from './components/InfoViews.jsx';

const HISTORY_KEY = 'medshield_ai_lookup_history_v1';
const REPORTS_KEY = 'medshield_ai_reports_v1';
const MAX_HISTORY_ITEMS = 25;

function loadJson(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [session, setSession] = useState(() => getActiveSession());
  const [guestMode, setGuestMode] = useState(false);
  const [activeNav, setActiveNav] = useState('identify');
  const [selectedGuideId, setSelectedGuideId] = useState(null);
  const [inputMode, setInputMode] = useState('scan'); // Default to upload/scan inside workspace like Fig 5.2.1.2
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentResult, setCurrentResult] = useState(null);
  const [history, setHistory] = useState(() => loadJson(HISTORY_KEY));
  const [reports, setReports] = useState(() => loadJson(REPORTS_KEY));

  useEffect(() => {
    ensureDemoUser();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
    } catch {
      // Ignore quota errors
    }
  }, [reports]);

  // Show the Home & Login screen (Figure 5.2.1.1, Report p. 42) when not authenticated
  if (!session && !guestMode) {
    return (
      <HomeLoginScreen
        onAuthenticated={(newSession) => {
          setSession(newSession);
          setGuestMode(false);
          setActiveNav('identify');
          window.scrollTo({ top: 0 });
        }}
        onBrowseGuest={() => {
          setGuestMode(true);
          setActiveNav('identify');
          setInputMode('search');
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  function handleSignOut() {
    clearSession();
    setSession(null);
    setGuestMode(false);
    setCurrentResult(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0 });
  }

  function handleSwitchNav(navId) {
    setActiveNav(navId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleRunEvaluation(fields, options = {}) {
    const result = evaluateMedicineQuery(fields, MEDICINE_RECORDS, options);
    result.ownerEmail = session?.email || 'guest';
    setCurrentResult(result);
    setHistory((prev) => [result, ...prev].slice(0, MAX_HISTORY_ITEMS));
    setActiveNav('identify');

    requestAnimationFrame(() => {
      const el = document.getElementById('results-section');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function handleFlagReport(result) {
    if (!result) return;
    if (reports.some((r) => r.scanId === result.scanId)) return;

    const medicineLabel =
      result.matches?.[0]?.record?.medicineName ||
      result.extractedFields?.medicineName ||
      'Unmatched medicine scan';
    const reason =
      result.warnings?.[0] ||
      result.reasons?.[0] ||
      'Flagged by user for independent pharmacist/admin review.';

    const entry = {
      reportId: `RPT-${Date.now().toString(36).toUpperCase()}`,
      scanId: result.scanId,
      medicineLabel,
      reason,
      status: 'Pending Review',
      submittedBy: session?.email || 'guest-preview',
      createdAt: new Date().toISOString()
    };
    setReports((prev) => [entry, ...prev]);
  }

  function handleSelectCatalogRecord(rec) {
    handleRunEvaluation(
      {
        medicineName: rec.medicineName,
        strength: rec.strength,
        dosageForm: rec.dosageForm,
        manufacturer: rec.manufacturer
      },
      { mode: 'search', dosageFormFilter: 'All forms' }
    );
  }

  const visibleHistory = session
    ? history.filter((item) => !item.ownerEmail || item.ownerEmail === session.email || item.ownerEmail === 'guest')
    : history;

  const isCurrentFlagged = currentResult
    ? reports.some((r) => r.scanId === currentResult.scanId)
    : false;

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Left Dark Sidebar — mirrors Figure 5.2.1.2 (Report p. 42) */}
      <WorkspaceSidebar
        activeNav={activeNav}
        onSelectNav={handleSwitchNav}
        session={session}
        historyCount={visibleHistory.length}
        flaggedCount={reports.filter((r) => r.status === 'Pending Review').length}
        onSignOut={handleSignOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Right Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue-600">
                {activeNav === 'identify'
                  ? '01 / Verify a Medicine'
                  : activeNav === 'guides'
                  ? '02 / Medicine Information Guide'
                  : activeNav === 'history'
                  ? '03 / Verification History'
                  : activeNav === 'catalog'
                  ? '04 / Reference Database'
                  : activeNav === 'admin'
                  ? '05 / Admin & Reports'
                  : 'Project Information'}
              </p>
              <p className="text-sm font-bold text-slate-900">
                Medicine Detection Using Computer Vision and OCR Technology
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            {activeNav === 'identify' && (
              <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-[11px] font-semibold text-slate-700">
                {currentResult ? 'STEP 02 · REVIEW' : inputMode === 'scan' ? 'STEP 01 · UPLOAD' : 'STEP 01 · SEARCH'}
              </span>
            )}
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main
          id="main-content"
          className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6 sm:px-6"
        >
          {activeNav !== 'safety' && activeNav !== 'guides' && <SafetyBanner />}

          {activeNav === 'identify' && (
            <>
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-7 no-print">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
                      <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                      OCR &amp; Reference Screening Workspace
                    </p>
                    <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900">
                      Verify a medicine
                    </h1>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      Upload a clear image of a medicine strip, bottle, or carton—or search by name
                      or active ingredient to review possible matches and label checks.
                    </p>
                  </div>

                  {/* Mode Switcher */}
                  <div
                    role="tablist"
                    aria-label="Choose verification method"
                    className="grid w-full grid-cols-3 rounded-xl border border-slate-200 bg-slate-100 p-1 sm:inline-flex sm:w-auto"
                  >
                    <button
                      role="tab"
                      type="button"
                      id="tab-scan"
                      aria-selected={inputMode === 'scan'}
                      aria-controls="panel-scan"
                      onClick={() => setInputMode('scan')}
                      className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 ${
                        inputMode === 'scan'
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">Photo</span>
                    </button>
                    <button
                      role="tab"
                      type="button"
                      id="tab-search"
                      aria-selected={inputMode === 'search'}
                      aria-controls="panel-search"
                      onClick={() => setInputMode('search')}
                      className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 ${
                        inputMode === 'search'
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">Search</span>
                    </button>
                    <button
                      role="tab"
                      type="button"
                      id="tab-api"
                      aria-selected={inputMode === 'api'}
                      aria-controls="panel-api"
                      onClick={() => setInputMode('api')}
                      className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 ${
                        inputMode === 'api'
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Server className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">Live API</span>
                    </button>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-6">
                  {inputMode === 'scan' ? (
                    <div id="panel-scan" role="tabpanel" aria-labelledby="tab-scan">
                      <PhotoScanPanel
                        records={MEDICINE_RECORDS}
                        onScanComplete={handleRunEvaluation}
                      />
                    </div>
                  ) : inputMode === 'search' ? (
                    <div id="panel-search" role="tabpanel" aria-labelledby="tab-search">
                      <SearchPanel
                        records={MEDICINE_RECORDS}
                        onSubmitSearch={handleRunEvaluation}
                      />
                    </div>
                  ) : (
                    <div id="panel-api" role="tabpanel" aria-labelledby="tab-api">
                      <LiveMedicineSearch />
                    </div>
                  )}
                </div>
              </section>

              {currentResult && inputMode !== 'api' && (
                <ResultsView
                  result={currentResult}
                  onFlagReport={handleFlagReport}
                  isAlreadyFlagged={isCurrentFlagged}
                  onOpenGuide={(guideId) => {
                    setSelectedGuideId(guideId);
                    setActiveNav('guides');
                    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'auto' }));
                  }}
                />
              )}
            </>
          )}

          {activeNav === 'guides' && (
            <MedicineInfoView
              selectedGuideId={selectedGuideId}
              onSelectGuideId={setSelectedGuideId}
            />
          )}

          {activeNav === 'catalog' && (
            <CatalogView records={MEDICINE_RECORDS} onSelectRecord={handleSelectCatalogRecord} />
          )}

          {activeNav === 'history' && (
            <HistoryView
              history={visibleHistory}
              onSelectHistoryItem={(item) => {
                setCurrentResult(item);
                setActiveNav('identify');
                requestAnimationFrame(() => {
                  const el = document.getElementById('results-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
              }}
              onDeleteItem={(scanId) => {
                setHistory((prev) => prev.filter((i) => i.scanId !== scanId));
                if (currentResult?.scanId === scanId) setCurrentResult(null);
              }}
              onClearAll={() => {
                setHistory([]);
                setCurrentResult(null);
              }}
            />
          )}

          {activeNav === 'admin' && (
            <AdminReportsView
              reports={reports}
              recordsCount={MEDICINE_RECORDS.length}
              onUpdateStatus={(reportId, nextStatus) =>
                setReports((prev) =>
                  prev.map((r) => (r.reportId === reportId ? { ...r, status: nextStatus } : r))
                )
              }
              onDeleteReport={(reportId) =>
                setReports((prev) => prev.filter((r) => r.reportId !== reportId))
              }
            />
          )}

          {activeNav === 'how' && <HowItWorksView />}
          {activeNav === 'research' && <DatasetsResearchView />}
          {activeNav === 'safety' && <SafetyLimitationsView />}
          {activeNav === 'about' && <AboutProjectView />}
        </main>

        <footer className="mt-8 border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-600 sm:px-6 no-print">
          <div className="mx-auto flex max-w-5xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <strong>Medicine Detection Using Computer Vision and OCR Technology</strong> · Sarangi
              Milind Patil, Dipiksha Mahendra Gole &amp; Siddhi Santosh Pagdhare
            </p>
            <p className="text-slate-500">
              Informational prototype only — verify with a pharmacist.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
