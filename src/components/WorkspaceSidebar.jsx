import React from 'react';
import {
  BookOpen,
  Clock,
  Database,
  Flag,
  Info,
  LogOut,
  Plus,
  ScanLine,
  ShieldAlert,
  UserCircle2,
  X
} from 'lucide-react';

export function WorkspaceSidebar({
  activeNav,
  onSelectNav,
  session,
  historyCount,
  flaggedCount,
  onSignOut,
  mobileOpen,
  onCloseMobile
}) {
  const mainLinks = [
    { id: 'identify', label: 'Verify Medicine', icon: ScanLine },
    { id: 'guides', label: 'Medicine Guide', icon: BookOpen },
    { id: 'history', label: 'Verification History', icon: Clock, badge: historyCount },
    { id: 'catalog', label: 'Reference Database', icon: Database },
    { id: 'admin', label: 'Admin & Reports', icon: Flag, badge: flaggedCount }
  ];

  const resourceLinks = [
    { id: 'how', label: 'How It Works', icon: BookOpen },
    { id: 'research', label: 'Datasets & Research', icon: Database },
    { id: 'safety', label: 'Safety & Limitations', icon: ShieldAlert },
    { id: 'about', label: 'About Project', icon: Info }
  ];

  function handleNav(id) {
    onSelectNav(id);
    onCloseMobile?.();
  }

  const sidebarBody = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-4">
        <button
          type="button"
          onClick={() => handleNav('identify')}
          className="flex items-center gap-2.5 text-left"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-600/30"
            aria-hidden="true"
          >
            <Plus className="h-4 w-4 stroke-[2.75]" />
          </span>
          <div>
            <span className="block text-sm font-bold leading-tight text-white">MedShield AI</span>
            <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Medicine Intelligence
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Main links */}
      <nav aria-label="Workspace navigation" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div>
          <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Workspace
          </p>
          <ul className="space-y-1">
            {mainLinks.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNav(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                      active
                        ? 'bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/40'
                        : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-200">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Resources
          </p>
          <ul className="space-y-1">
            {resourceLinks.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNav(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                      active
                        ? 'bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/40'
                        : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Account footer */}
      <div className="border-t border-slate-800/80 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-900/80 px-3 py-2.5">
          <UserCircle2 className="h-7 w-7 shrink-0 text-blue-400" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {session ? session.name : 'Guest Preview'}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {session ? session.email : 'Not signed in'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-700 hover:bg-slate-900 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          {session ? 'Sign out to Login Screen' : 'Go to Login Screen'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sticky sidebar */}
      <aside className="hidden h-screen w-64 shrink-0 lg:sticky lg:top-0 lg:block no-print">
        {sidebarBody}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[82vw] shadow-2xl">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}
