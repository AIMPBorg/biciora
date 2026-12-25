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
    <div className="space-y-10 pb-16">
      {/* Full-bleed photographic dark editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-carbon-950 border border-slate-800/90 text-white shadow-2xl min-h-[460px] flex items-center">
        <img
          src="/images/hero-workshop.webp"
          alt="Biciora Pro Bicycle Workshop"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-carbon-950 via-carbon-950/90 to-carbon-950/30" />
        <div className="absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-neon-400/15 blur-3xl pointer-events-none" />
        <div className="absolute right-10 -top-20 h-64 w-64 rounded-full bg-aimpb-400/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl px-6 py-12 sm:px-12 sm:py-16 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-neon-400/15 border border-neon-400/40 px-3.5 py-1 text-xs font-extrabold text-neon-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.landing.badge}
            </span>
            <a
              href="https://www.aimpb.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-aimpb-500/20 border border-aimpb-400/40 px-3 py-1 text-xs font-bold text-aimpb-300 hover:bg-aimpb-500/30 transition"
            >
              <Award className="h-3.5 w-3.5" />
              AIMPB
            </a>
          </div>

          <div className="dark">
            <BicioraLogo />
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08] text-white">
            {t.landing.heroTitle}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
            {t.landing.heroDesc}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleWorkshopCta}
              disabled={signingIn}
              className="biciora-btn-primary px-6 py-3.5 text-sm"
            >
              <Wrench className="h-4 w-4" />
              <span>{user ? t.landing.ctaContinue : t.landing.ctaWorkshop}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenTracker}
              className="inline-flex items-center gap-2 rounded-xl bg-aimpb-500/20 hover:bg-aimpb-500/30 border border-aimpb-400/40 text-aimpb-200 font-bold text-sm px-5 py-3.5 backdrop-blur-sm transition"
            >
              <Search className="h-4 w-4" />
              <span>{t.landing.ctaTrack}</span>
            </button>

            <button
              type="button"
              onClick={onOpenDirectory}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm px-5 py-3.5 backdrop-blur-sm transition"
            >
              <MapPin className="h-4 w-4" />
              <span>{t.landing.ctaDirectory}</span>
            </button>
          </div>

          <p className="text-xs text-slate-400 pt-1">{t.landing.freeHighlight}</p>
        </div>
      </section>

      {/* Visual photographic feature cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="group biciora-card overflow-hidden flex flex-col hover:border-neon-400/50 transition">
          <div className="relative h-44 overflow-hidden bg-carbon-950">
            <img
              src="/images/card-suspension.webp"
              alt={t.landing.f1Title}
              className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/90 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 h-9 w-9 rounded-xl bg-neon-400 text-carbon-950 flex items-center justify-center shadow-neon">
              <Wrench className="h-5 w-5" />
            </div>
          </div>
          <div className="p-5 space-y-2 flex-1">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {t.landing.f1Title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.landing.f1Desc}
            </p>
          </div>
        </div>

        <div className="group biciora-card overflow-hidden flex flex-col hover:border-aimpb-400/50 transition">
          <div className="relative h-44 overflow-hidden bg-carbon-950">
            <img
              src="/images/card-ebike-wheel.webp"
              alt={t.landing.f2Title}
              className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/90 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 h-9 w-9 rounded-xl bg-aimpb-500 text-white flex items-center justify-center shadow-aimpb">
              <Search className="h-5 w-5" />
            </div>
          </div>
          <div className="p-5 space-y-2 flex-1">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {t.landing.f2Title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.landing.f2Desc}
            </p>
          </div>
        </div>

        <div className="group biciora-card overflow-hidden flex flex-col hover:border-neon-400/50 transition">
          <div className="relative h-44 overflow-hidden bg-carbon-950">
            <img
              src="/images/card-workshop-dir.webp"
              alt={t.landing.f3Title}
              className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/90 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 h-9 w-9 rounded-xl bg-neon-400 text-carbon-950 flex items-center justify-center shadow-neon">
              <Globe2 className="h-5 w-5" />
            </div>
          </div>
          <div className="p-5 space-y-2 flex-1">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {t.landing.f3Title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.landing.f3Desc}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
