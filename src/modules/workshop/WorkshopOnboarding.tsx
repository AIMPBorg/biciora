import React, { useState } from 'react';
import { Award, CheckCircle2, Wrench } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { COUNTRIES, CURRENCIES, slugify } from '../../lib/format';
import type { CurrencyCode } from '../../types/domain';
import { createWorkshopWithSeed } from './firestoreService';

interface Props {
  ownerId: string;
}

export const WorkshopOnboarding: React.FC<Props> = ({ ownerId }) => {
  const { t, locale } = useI18n();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [country, setCountry] = useState('Colombia');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('COP');
  const [hourlyRate, setHourlyRate] = useState('0');
  const [aimpbCertified, setAimpbCertified] = useState(false);
  const [aimpbCertCode, setAimpbCertCode] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = slugify(slug || name);
    if (!name.trim() || !cleanSlug) return;
    setSaving(true);
    setError(null);
    try {
      await createWorkshopWithSeed(ownerId, {
        name: name.trim(),
        slug: cleanSlug,
        country,
        city,
        address,
        phone,
        whatsapp: whatsapp || phone,
        currency,
        locale,
        hourlyRate: Number(hourlyRate || 0),
        aimpbCertified,
        aimpbCertCode,
        isPublic,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error creating workshop');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-4">
      <div className="biciora-card p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3">
          <div className="h-12 w-12 rounded-2xl bg-neon-400 text-carbon-950 flex items-center justify-center shrink-0 shadow-neon">
            <Wrench className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              {t.onboarding.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t.onboarding.subtitle}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.onboarding.workshopName} *
              </label>
              <input
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ej. Taller Colombia en Bicicleta"
                className="w-full biciora-input px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.onboarding.slug} *
              </label>
              <div className="flex items-center rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden bg-slate-50 dark:bg-carbon-950">
                <span className="px-3 text-xs text-aimpb-600 dark:text-aimpb-400 font-mono">
                  /booking/
                </span>
                <input
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="colombia-en-bicicleta"
                  className="flex-1 bg-white dark:bg-carbon-900 text-slate-900 dark:text-white px-3 py-2.5 text-sm font-mono outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.onboarding.country}
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full biciora-input px-3.5 py-2.5 text-sm"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.onboarding.city}
              </label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bogotá / Santiago / São Paulo"
                className="w-full biciora-input px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.onboarding.address}
              </label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full biciora-input px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.onboarding.phone}
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+57 300 000 0000"
                className="w-full biciora-input px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.onboarding.whatsapp}
              </label>
              <input
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+573000000000"
                className="w-full biciora-input px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.onboarding.currency}
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full biciora-input px-3.5 py-2.5 text-sm"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.onboarding.hourlyRate}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="w-full biciora-input px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-aimpb-500/10 border border-aimpb-400/35 p-4 space-y-3">
            <label className="flex items-center gap-2.5 text-sm font-bold text-aimpb-800 dark:text-aimpb-300 cursor-pointer">
              <input
                type="checkbox"
                checked={aimpbCertified}
                onChange={(e) => setAimpbCertified(e.target.checked)}
                className="h-4 w-4 rounded text-aimpb-500"
              />
              <Award className="h-4 w-4 text-aimpb-500 dark:text-aimpb-400" />
              <span>{t.onboarding.aimpbCertified}</span>
            </label>
            {aimpbCertified && (
              <input
                value={aimpbCertCode}
                onChange={(e) => setAimpbCertCode(e.target.value)}
                placeholder={t.onboarding.aimpbCertCode}
                className="w-full biciora-input px-3.5 py-2 text-sm"
              />
            )}
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 rounded text-neon-500"
            />
            <span>{t.onboarding.isPublic}</span>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-600 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <button type="submit" disabled={saving} className="w-full biciora-btn-primary py-3.5 text-sm">
            <CheckCircle2 className="h-5 w-5" />
            <span>{saving ? t.common.loading : t.onboarding.createBtn}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
