import type { ReactNode } from 'react';

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-sm">
        <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      </div>
      <div>
        <p className="text-sm font-bold text-white tracking-tight">EMIL</p>
        <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Claims Studio</p>
      </div>
    </div>
  );
}

interface LayoutProps {
  activeView: 'funnel' | 'claims';
  onViewChange: (view: 'funnel' | 'claims') => void;
  children: ReactNode;
  toolbar?: ReactNode;
}

export function Layout({ activeView, onViewChange, children, toolbar }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-navy-950 border-b border-white/5">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">{toolbar}</div>
        </div>
      </header>

      <div className="flex-1 flex max-w-[1600px] mx-auto w-full">
        <aside className="w-56 shrink-0 border-r border-slate-200/80 bg-white p-4 hidden md:block">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-2 mb-3">
            Workspace
          </p>
          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => onViewChange('funnel')}
              className={activeView === 'funnel' ? 'nav-tab-active' : 'nav-tab-inactive'}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Funnel editor
            </button>
            <button
              type="button"
              onClick={() => onViewChange('claims')}
              className={activeView === 'claims' ? 'nav-tab-active' : 'nav-tab-inactive'}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Claims inbox
            </button>
          </nav>

          <div className="mt-8 p-3 rounded-xl bg-brand-50 border border-brand-100">
            <p className="text-xs font-semibold text-brand-800">Live config</p>
            <p className="text-[11px] text-brand-700/80 mt-1 leading-relaxed">
              Changes publish instantly to the embedded widget — no deploy required.
            </p>
          </div>
        </aside>

        <main className="flex-1 min-w-0 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

export function MobileNav({
  activeView,
  onViewChange,
}: {
  activeView: 'funnel' | 'claims';
  onViewChange: (view: 'funnel' | 'claims') => void;
}) {
  return (
    <div className="flex gap-2 mb-4 md:hidden">
      <button
        type="button"
        onClick={() => onViewChange('funnel')}
        className={`flex-1 py-2 text-sm font-medium rounded-lg ${activeView === 'funnel' ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}
      >
        Funnel
      </button>
      <button
        type="button"
        onClick={() => onViewChange('claims')}
        className={`flex-1 py-2 text-sm font-medium rounded-lg ${activeView === 'claims' ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}
      >
        Claims
      </button>
    </div>
  );
}
