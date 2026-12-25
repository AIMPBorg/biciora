import React, { useEffect, useState } from 'react';
import { ExternalLink, LogOut, MapPin, Moon, Search, Sun, Wrench } from 'lucide-react';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { ThemeProvider, useTheme } from './modules/theme/ThemeContext';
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
  const { theme, toggleTheme } = useTheme();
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
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900 dark:bg-carbon-950 dark:text-slate-100 transition-colors duration-200">
      {/* Top Navbar */}
      <header className="no-print sticky top-0 z-40 bg-white/90 dark:bg-carbon-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/90">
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
                  ? 'bg-neon-400/15 text-neon-700 dark:text-neon-400 border border-neon-500/30'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-carbon-800'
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
                  ? 'bg-aimpb-500/15 text-aimpb-700 dark:text-aimpb-400 border border-aimpb-400/30'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-carbon-800'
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
                  ? 'bg-aimpb-500/15 text-aimpb-700 dark:text-aimpb-400 border border-aimpb-400/30'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-carbon-800'
              }`}
            >
              <MapPin className="h-4 w-4" />
              {t.nav.directory}
            </button>
          </nav>

          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-carbon-900 dark:text-neon-400 dark:hover:bg-carbon-800 transition"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* ES / PT / EN switcher */}
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-carbon-900 border border-slate-200 dark:border-slate-800 p-0.5 text-[11px] font-bold">
              {(['es', 'pt', 'en'] as Locale[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  className={`px-2 py-1 rounded-lg uppercase transition ${
                    locale === l
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-aimpb-500/20 dark:text-aimpb-300'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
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
                  className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-carbon-900 dark:border dark:border-slate-800 dark:hover:bg-carbon-800 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  {user.photoURL && (
                    <img
                      src={user.photoURL}
                      alt=""
                      className="h-5 w-5 rounded-full ring-1 ring-neon-400/50"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <span className="max-w-[110px] truncate">{user.displayName || user.email}</span>
                </button>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 dark:border-slate-800 dark:bg-carbon-900 dark:hover:bg-carbon-800 dark:text-slate-300"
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
                className="biciora-btn-primary text-xs px-3.5 py-2"
              >
                {t.nav.signIn}
              </button>
            )}
          </div>
        </div>

        {/* Mobile bottom-row nav */}
        <div className="md:hidden flex items-center justify-around border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 bg-white dark:bg-carbon-950 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => navigate({ view: 'workshop' })}
            className={`px-3 py-1 rounded-lg ${
              route.view === 'workshop'
                ? 'bg-neon-400/15 text-neon-700 dark:text-neon-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.nav.workshop}
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: 'tracker' })}
            className={`px-3 py-1 rounded-lg ${
              route.view === 'tracker'
                ? 'bg-aimpb-500/15 text-aimpb-700 dark:text-aimpb-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.nav.tracker}
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: 'directory' })}
            className={`px-3 py-1 rounded-lg ${
              route.view === 'directory'
                ? 'bg-aimpb-500/15 text-aimpb-700 dark:text-aimpb-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.nav.directory}
          </button>
        </div>
      </header>

      {/* Embedded preview / popup blocked fallback banner */}
      {!user && (needsStandaloneBrowser || authError) && (
        <div className="no-print bg-aimpb-950/90 border-b border-aimpb-500/30 px-4 py-2.5 text-xs text-aimpb-100">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>{t.common.popupHint}</span>
            <a
              href={standaloneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-neon-400 text-carbon-950 font-extrabold px-3 py-1.5 hover:bg-neon-300"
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
      <footer className="no-print border-t border-slate-200 dark:border-slate-800/90 bg-white dark:bg-carbon-950 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div>
            <strong className="text-slate-900 dark:text-white">Biciora</strong> ·{' '}
            {t.brand.initiative} (
            <a
              href="https://www.aimpb.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-aimpb-600 dark:text-aimpb-400 underline hover:text-neon-500"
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
              className="font-bold text-slate-800 dark:text-neon-400 hover:underline"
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
  <ThemeProvider>
    <I18nProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </I18nProvider>
  </ThemeProvider>
);

export default App;
