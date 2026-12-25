import React, { useEffect, useState } from 'react';
import { ExternalLink, LogOut, MapPin, Search, Wrench } from 'lucide-react';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { AuthProvider, useAuth } from './modules/auth/AuthContext';
import { BicioraLogo } from './components/BicioraLogo';
import { LandingView } from './modules/public-portal/LandingView';
import { PublicTrackerView } from './modules/public-portal/PublicTrackerView';
import { PublicDirectoryView } from './modules/public-portal/PublicDirectoryView';
import { WorkshopPortal } from './modules/workshop/WorkshopPortal';
import type { Locale } from './types/domain';

type RouteState =
  | { view: 'home' }
  | { view: 'workshop' }
  | { view: 'tracker'; code?: string }
  | { view: 'directory'; bookingSlug?: string };

function parseLocation(): RouteState {
  if (typeof window === 'undefined') return { view: 'home' };
  const p = window.location.pathname;
  if (p.startsWith('/workshop')) return { view: 'workshop' };
  if (p.startsWith('/track/')) {
    return { view: 'tracker', code: decodeURIComponent(p.replace('/track/', '').split('/')[0]) };
  }
  if (p === '/track') return { view: 'tracker' };
  if (p.startsWith('/booking/')) {
    return {
      view: 'directory',
      bookingSlug: decodeURIComponent(p.replace('/booking/', '').split('/')[0]),
    };
  }
  if (p.startsWith('/directory')) return { view: 'directory' };
  return { view: 'home' };
}

const AppShell: React.FC = () => {
  const { locale, setLocale, t } = useI18n();
  const { user, signIn, signOut, signingIn, needsStandaloneBrowser, standaloneUrl, authError } =
    useAuth();
  const [route, setRoute] = useState<RouteState>(parseLocation);

  const navigate = (next: RouteState) => {
    setRoute(next);
    let path = '/';
    if (next.view === 'workshop') path = '/workshop';
    if (next.view === 'tracker') path = next.code ? `/track/${next.code}` : '/track';
    if (next.view === 'directory') {
      path = next.bookingSlug ? `/booking/${next.bookingSlug}` : '/directory';
    }
    window.history.pushState({}, '', path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onPop = () => setRoute(parseLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button type="button" onClick={() => navigate({ view: 'home' })} className="text-left">
            <BicioraLogo compact />
          </button>

          <nav className="hidden md:flex items-center gap-1">
            <button
              type="button"
              onClick={() => navigate({ view: 'workshop' })}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                route.view === 'workshop'
                  ? 'bg-biciora-50 text-biciora-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Wrench className="h-4 w-4" />
              {t.nav.workshop}
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'tracker' })}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                route.view === 'tracker'
                  ? 'bg-biciora-50 text-biciora-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Search className="h-4 w-4" />
              {t.nav.tracker}
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'directory' })}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                route.view === 'directory'
                  ? 'bg-biciora-50 text-biciora-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <MapPin className="h-4 w-4" />
              {t.nav.directory}
            </button>
          </nav>

          <div className="flex items-center gap-2">
            {/* ES / PT / EN switcher */}
            <div className="inline-flex rounded-xl bg-slate-100 p-0.5 text-[11px] font-bold">
              {(['es', 'pt', 'en'] as Locale[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  className={`px-2 py-1 rounded-lg uppercase transition ${
                    locale === l ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate({ view: 'workshop' })}
                  className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800"
                >
                  {user.photoURL && (
                    <img
                      src={user.photoURL}
                      alt=""
                      className="h-5 w-5 rounded-full"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <span className="max-w-[110px] truncate">{user.displayName || user.email}</span>
                </button>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600"
                  title={t.nav.signOut}
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  const u = await signIn();
                  if (u) navigate({ view: 'workshop' });
                }}
                disabled={signingIn}
                className="rounded-xl bg-biciora-600 hover:bg-biciora-700 text-white text-xs font-bold px-3.5 py-2 transition disabled:opacity-50"
              >
                {t.nav.signIn}
              </button>
            )}
          </div>
        </div>

        {/* Mobile bottom-row nav */}
        <div className="md:hidden flex items-center justify-around border-t border-slate-100 px-2 py-1.5 bg-white text-[11px] font-bold">
          <button
            type="button"
            onClick={() => navigate({ view: 'workshop' })}
            className={`px-3 py-1 rounded-lg ${route.view === 'workshop' ? 'bg-biciora-50 text-biciora-700' : 'text-slate-600'}`}
          >
            {t.nav.workshop}
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: 'tracker' })}
            className={`px-3 py-1 rounded-lg ${route.view === 'tracker' ? 'bg-biciora-50 text-biciora-700' : 'text-slate-600'}`}
          >
            {t.nav.tracker}
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: 'directory' })}
            className={`px-3 py-1 rounded-lg ${route.view === 'directory' ? 'bg-biciora-50 text-biciora-700' : 'text-slate-600'}`}
          >
            {t.nav.directory}
          </button>
        </div>
      </header>

      {/* Embedded preview / popup blocked fallback banner */}
      {!user && (needsStandaloneBrowser || authError) && (
        <div className="no-print bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-950">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>{t.common.popupHint}</span>
            <a
              href={standaloneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-900 text-white font-bold px-3 py-1.5 hover:bg-amber-800"
            >
              <span>{t.nav.openBrowser}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6">
        {route.view === 'home' && (
          <LandingView
            onOpenWorkshop={() => navigate({ view: 'workshop' })}
            onOpenTracker={() => navigate({ view: 'tracker' })}
            onOpenDirectory={() => navigate({ view: 'directory' })}
          />
        )}
        {route.view === 'workshop' && <WorkshopPortal />}
        {route.view === 'tracker' && <PublicTrackerView initialCode={route.code} />}
        {route.view === 'directory' && (
          <PublicDirectoryView initialBookingSlug={route.bookingSlug} />
        )}
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            <strong className="text-slate-800">Biciora</strong> · {t.brand.initiative} (
            <a
              href="https://www.aimpb.org"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-biciora-700"
            >
              www.aimpb.org
            </a>
            )
          </div>
          <div className="flex items-center gap-3">
            <span>{t.brand.license}</span>
            <a
              href="https://github.com/AIMPBorg/biciora"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-700 hover:text-biciora-700 underline"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => (
  <I18nProvider>
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  </I18nProvider>
);

export default App;
