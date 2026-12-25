import React from 'react';
import {
  ArrowRight,
  Award,
  Globe2,
  MapPin,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { useAuth } from '../auth/AuthContext';
import { BicioraLogo } from '../../components/BicioraLogo';

interface LandingViewProps {
  onOpenWorkshop: () => void;
  onOpenTracker: () => void;
  onOpenDirectory: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onOpenWorkshop,
  onOpenTracker,
  onOpenDirectory,
}) => {
  const { t } = useI18n();
  const { user, signIn, signingIn } = useAuth();

  const handleWorkshopCta = async () => {
    if (user) {
      onOpenWorkshop();
      return;
    }
    const signedUser = await signIn();
    if (signedUser) {
      onOpenWorkshop();
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white px-6 py-12 sm:px-12 sm:py-16 shadow-xl">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-biciora-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-biciora-400/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-biciora-500/15 border border-biciora-400/30 px-3.5 py-1.5 text-xs font-semibold text-biciora-300">
            <ShieldCheck className="h-4 w-4" />
            <span>{t.landing.badge}</span>
          </div>

          <div className="inline-block rounded-2xl bg-white px-4 py-2.5 shadow-md">
            <BicioraLogo />
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white">
            {t.landing.heroTitle}
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            {t.landing.heroDesc}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleWorkshopCta}
              disabled={signingIn}
              className="inline-flex items-center gap-2 rounded-xl bg-biciora-500 hover:bg-biciora-600 text-white font-bold px-6 py-3.5 shadow-lg shadow-biciora-500/25 transition disabled:opacity-60"
            >
              <Wrench className="h-5 w-5" />
              <span>{user ? t.landing.ctaContinue : t.landing.ctaWorkshop}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenTracker}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold px-5 py-3.5 transition"
            >
              <Search className="h-4 w-4" />
              <span>{t.landing.ctaTrack}</span>
            </button>

            <button
              type="button"
              onClick={onOpenDirectory}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold px-5 py-3.5 transition"
            >
              <MapPin className="h-4 w-4" />
              <span>{t.landing.ctaDirectory}</span>
            </button>
          </div>

          <p className="text-xs sm:text-sm text-slate-400 flex items-center gap-2 pt-2">
            <Award className="h-4 w-4 text-biciora-400 shrink-0" />
            <span>
              {t.landing.freeHighlight} ·{' '}
              <a
                href="https://www.aimpb.org"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white"
              >
                AIMPB
              </a>
            </span>
          </p>
        </div>
      </section>

      {/* Feature pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="h-11 w-11 rounded-xl bg-biciora-50 text-biciora-600 flex items-center justify-center">
            <Wrench className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">{t.landing.f1Title}</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{t.landing.f1Desc}</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="h-11 w-11 rounded-xl bg-biciora-50 text-biciora-600 flex items-center justify-center">
            <Search className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">{t.landing.f2Title}</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{t.landing.f2Desc}</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="h-11 w-11 rounded-xl bg-biciora-50 text-biciora-600 flex items-center justify-center">
            <Globe2 className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">{t.landing.f3Title}</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{t.landing.f3Desc}</p>
        </div>
      </section>
    </div>
  );
};
