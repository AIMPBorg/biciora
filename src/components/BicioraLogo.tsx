import React from 'react';
import { useI18n } from '../i18n/I18nContext';

export const BicioraLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t } = useI18n();

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* Precision neon cog + bike emblem SVG */}
      <div
        className={`relative flex items-center justify-center rounded-xl bg-carbon-900 border border-neon-400/40 shadow-neon ${
          compact ? 'h-10 w-10 p-1.5' : 'h-14 w-14 p-2'
        }`}
      >
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          {/* Outer gear teeth */}
          <path
            d="M28 4h8l1.6 6.1a21.5 21.5 0 0 1 5.4 2.2l5.4-3.2 5.7 5.7-3.2 5.4a21.5 21.5 0 0 1 2.2 5.4L59 27.2v8l-6.1 1.6a21.5 21.5 0 0 1-2.2 5.4l3.2 5.4-5.7 5.7-5.4-3.2a21.5 21.5 0 0 1-5.4 2.2L36 58.4h-8l-1.6-6.1a21.5 21.5 0 0 1-5.4-2.2l-5.4 3.2-5.7-5.7 3.2-5.4a21.5 21.5 0 0 1-2.2-5.4L5 35.2v-8l6.1-1.6a21.5 21.5 0 0 1 2.2-5.4l-3.2-5.4 5.7-5.7 5.4 3.2a21.5 21.5 0 0 1 5.4-2.2L28 4z"
            fill="none"
            stroke="#A3FF12"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Electric blue speed arc */}
          <path
            d="M11 49C22 57 44 55 54 38"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Minimalist road bicycle silhouette */}
          <circle cx="22.5" cy="36.5" r="6" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
          <circle cx="42.5" cy="36.5" r="6" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
          <path
            d="M22.5 36.5L30.5 25h9.5l2.5 11.5M30.5 25l3.5 11.5h-11.5M28 21.5h5M39 22h4.5c1.5 0 2.5 1 2.5 2.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="leading-tight">
        <div
          className={`font-black italic tracking-tight flex items-center gap-1.5 ${
            compact ? 'text-xl' : 'text-3xl sm:text-4xl'
          }`}
        >
          <span className="text-slate-900 dark:text-white">Bici</span>
          <span className="text-neon-600 dark:text-neon-400">ora</span>
        </div>
        <div
          className={`font-bold uppercase tracking-widest text-aimpb-600 dark:text-aimpb-400 ${
            compact ? 'text-[9px] hidden sm:block' : 'text-[11px] sm:text-xs mt-0.5'
          }`}
        >
          {t.brand.subtitle}
        </div>
      </div>
    </div>
  );
};
