import React from 'react';
import { useI18n } from '../i18n/I18nContext';

export const BicioraLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t } = useI18n();

  if (compact) {
    return (
      <div className="flex items-center gap-2.5 select-none">
        <div className="relative h-9 w-9 rounded-xl bg-biciora-500/10 border border-biciora-500/25 flex items-center justify-center overflow-hidden">
          <img
            src="/brand/logo-biciora.png"
            alt="Biciora"
            className="h-7 w-7 object-cover object-left scale-125"
          />
        </div>
        <div className="leading-tight">
          <div className="text-lg font-black italic tracking-tight text-biciora-600">
            Biciora
          </div>
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 hidden sm:block">
            {t.brand.subtitle}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-start">
      <img
        src="/brand/logo-biciora.png"
        alt="Biciora — AIMPB"
        className="h-14 sm:h-16 w-auto object-contain"
      />
    </div>
  );
};
