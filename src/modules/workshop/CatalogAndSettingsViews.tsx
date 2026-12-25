import React, { useState } from 'react';
import { Award, Calendar, Check, Plus, Save, Trash2, Wrench, X } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { SERVICE_CATEGORY_ORDER } from '../../data/defaultCatalog';
import { COUNTRIES, CURRENCIES, slugify } from '../../lib/format';
import type {
  BookingRequest,
  CurrencyCode,
  ServiceCatalogItem,
  ServiceCategoryId,
  Workshop,
} from '../../types/domain';
import {
  createCatalogItem,
  deleteCatalogItem,
  updateBookingStatus,
  updateCatalogItem,
  updateWorkshop,
} from './firestoreService';

export const CatalogView: React.FC<{
  ownerId: string;
  workshop: Workshop;
  catalog: ServiceCatalogItem[];
}> = ({ ownerId, workshop, catalog }) => {
  const { t } = useI18n();
  const [catFilter, setCatFilter] = useState<ServiceCategoryId | 'all'>('all');
  const [newCat, setNewCat] = useState<ServiceCategoryId>('maintenance');
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const [checkItems, setCheckItems] = useState<string[]>(workshop.checklistTemplates || []);
  const [newCheck, setNewCheck] = useState('');
  const [checkSaved, setCheckSaved] = useState(false);

  const visible = catalog.filter((i) => (catFilter === 'all' ? true : i.category === catFilter));

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await createCatalogItem(ownerId, workshop.id, {
      category: newCat,
      name: newName,
      basePrice: Number(newPrice || 0),
      active: true,
      isCustom: true,
    });
    setNewName('');
    setNewPrice('');
  };

  const handleSaveChecklist = async () => {
    await updateWorkshop(workshop.id, { checklistTemplates: checkItems });
    setCheckSaved(true);
    setTimeout(() => setCheckSaved(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">{t.catalog.title}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">{t.catalog.subtitle}</p>
      </div>

      <form
        onSubmit={handleAddService}
        className="biciora-card p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5"
      >
        <select
          value={newCat}
          onChange={(e) => setNewCat(e.target.value as ServiceCategoryId)}
          className="sm:col-span-3 biciora-input px-3 py-2 text-sm"
        >
          {SERVICE_CATEGORY_ORDER.map((c) => (
            <option key={c} value={c}>
              {t.categories[c]}
            </option>
          ))}
        </select>
        <input
          required
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={t.catalog.serviceName}
          className="sm:col-span-5 biciora-input px-3 py-2 text-sm"
        />
        <input
          type="number"
          min="0"
          value={newPrice}
          onChange={(e) => setNewPrice(e.target.value)}
          placeholder={`${t.catalog.basePrice} (${workshop.currency})`}
          className="sm:col-span-2 biciora-input px-3 py-2 text-sm"
        />
        <button type="submit" className="sm:col-span-2 biciora-btn-primary text-sm py-2">
          <Plus className="h-4 w-4" />
          {t.orders.add}
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
            catFilter === 'all'
              ? 'bg-neon-400 text-carbon-950'
              : 'bg-white dark:bg-carbon-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          ({catalog.length})
        </button>
        {SERVICE_CATEGORY_ORDER.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              catFilter === c
                ? 'bg-aimpb-500 text-white'
                : 'bg-white dark:bg-carbon-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.categories[c]}
          </button>
        ))}
      </div>

      <div className="biciora-card divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        {visible.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 py-3 text-sm"
          >
            <div className="flex items-center gap-3 flex-1 min-w-[200px]">
              <input
                type="checkbox"
                checked={item.active}
                onChange={(e) => updateCatalogItem(item.id, { active: e.target.checked })}
                className="rounded text-neon-500 h-4 w-4"
              />
              <div className="flex-1">
                <input
                  defaultValue={item.name}
                  onBlur={(e) => {
                    if (e.target.value.trim() && e.target.value.trim() !== item.name) {
                      updateCatalogItem(item.id, { name: e.target.value.trim() });
                    }
                  }}
                  className="w-full font-medium text-slate-900 dark:text-white bg-transparent focus:bg-slate-50 dark:focus:bg-carbon-950 rounded px-1.5 py-0.5 outline-none"
                />
                <span className="text-[11px] font-bold uppercase text-aimpb-600 dark:text-aimpb-400 px-1.5">
                  {t.categories[item.category]}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">{workshop.currency}</span>
              <input
                type="number"
                min="0"
                defaultValue={item.basePrice}
                onBlur={(e) => {
                  const val = Number(e.target.value || 0);
                  if (val !== item.basePrice) {
                    updateCatalogItem(item.id, { basePrice: val });
                  }
                }}
                className="w-28 biciora-input px-2.5 py-1.5 text-right font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => deleteCatalogItem(item.id)}
                className="p-1.5 text-slate-400 hover:text-red-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="biciora-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            {t.catalog.checklistTitle}
          </h3>
          <button
            type="button"
            onClick={handleSaveChecklist}
            className="biciora-btn-primary text-xs px-4 py-2"
          >
            <Save className="h-3.5 w-3.5" />
            {checkSaved ? t.settings.saved : t.catalog.saveChecklist}
          </button>
        </div>

        <div className="space-y-1.5">
          {checkItems.map((label, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-carbon-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-300"
            >
              <span>{label}</span>
              <button
                type="button"
                onClick={() => setCheckItems((prev) => prev.filter((_, i) => i !== idx))}
                className="text-slate-400 hover:text-red-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            value={newCheck}
            onChange={(e) => setNewCheck(e.target.value)}
            placeholder={t.catalog.addCheckItem}
            className="flex-1 biciora-input px-3 py-2 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              if (!newCheck.trim()) return;
              setCheckItems((prev) => [...prev, newCheck.trim()]);
              setNewCheck('');
            }}
            className="biciora-btn-secondary text-xs px-4 py-2"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const BookingsInboxView: React.FC<{
  bookings: BookingRequest[];
  onConvertToOrder: (booking: BookingRequest) => void;
}> = ({ bookings, onConvertToOrder }) => {
  const { t } = useI18n();
  const sorted = [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">{t.bookings.title}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">{t.bookings.subtitle}</p>
      </div>

      {sorted.length === 0 ? (
        <div className="biciora-card p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          {t.bookings.empty}
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((b) => (
            <div
              key={b.id}
              className="biciora-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-900 dark:text-white">{b.cyclistName}</span>
                  <span className="text-xs font-mono text-aimpb-600 dark:text-aimpb-400">
                    {b.cyclistPhone}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      b.status === 'pending'
                        ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-400/30'
                        : b.status === 'confirmed'
                          ? 'bg-aimpb-500/15 text-aimpb-700 dark:text-aimpb-300 border border-aimpb-400/30'
                          : b.status === 'converted'
                            ? 'bg-neon-400/20 text-neon-800 dark:text-neon-300 border border-neon-400/40'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {t.bookings[b.status]}
                  </span>
                </div>
                <div className="text-sm text-slate-800 dark:text-slate-200 font-medium">
                  {b.bikeDescription}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-aimpb-400" />
                  <span>{b.preferredDate}</span>
                  {b.notes && <span>· {b.notes}</span>}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {b.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.id, 'confirmed')}
                      className="biciora-btn-secondary text-xs px-3 py-2"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {t.bookings.confirm}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.id, 'declined')}
                      className="biciora-btn-ghost text-xs px-3 py-2"
                    >
                      {t.bookings.decline}
                    </button>
                  </>
                )}
                {b.status !== 'converted' && b.status !== 'declined' && (
                  <button
                    type="button"
                    onClick={() => {
                      updateBookingStatus(b.id, 'converted');
                      onConvertToOrder(b);
                    }}
                    className="biciora-btn-primary text-xs px-3.5 py-2"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    {t.bookings.createOrder}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const WorkshopSettingsView: React.FC<{ workshop: Workshop }> = ({ workshop }) => {
  const { t } = useI18n();
  const [name, setName] = useState(workshop.name);
  const [slug, setSlug] = useState(workshop.slug);
  const [country, setCountry] = useState(workshop.country);
  const [city, setCity] = useState(workshop.city);
  const [address, setAddress] = useState(workshop.address);
  const [phone, setPhone] = useState(workshop.phone);
  const [whatsapp, setWhatsapp] = useState(workshop.whatsapp);
  const [currency, setCurrency] = useState<CurrencyCode>(workshop.currency);
  const [hourlyRate, setHourlyRate] = useState(String(workshop.hourlyRate || 0));
  const [aimpbCertified, setAimpbCertified] = useState(workshop.aimpbCertified);
  const [aimpbCertCode, setAimpbCertCode] = useState(workshop.aimpbCertCode || '');
  const [isPublic, setIsPublic] = useState(workshop.isPublic);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateWorkshop(workshop.id, {
      name: name.trim(),
      slug: slugify(slug || name),
      country,
      city,
      address,
      phone,
      whatsapp,
      currency,
      hourlyRate: Number(hourlyRate || 0),
      aimpbCertified,
      aimpbCertCode: aimpbCertified ? aimpbCertCode.trim() : '',
      isPublic,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form onSubmit={handleSave} className="max-w-2xl biciora-card p-6 space-y-4">
      <h2 className="text-xl font-black text-slate-900 dark:text-white">{t.settings.title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            {t.onboarding.workshopName}
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full biciora-input px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            {t.onboarding.slug}
          </label>
          <input
            required
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            className="w-full biciora-input px-3.5 py-2.5 text-sm font-mono"
          />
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
            value={hourlyRate}
            onChange={(e) => setHourlyRate(e.target.value)}
            className="w-full biciora-input px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-aimpb-500/10 border border-aimpb-400/35 p-4 space-y-2.5">
        <label className="flex items-center gap-2 text-sm font-bold text-aimpb-800 dark:text-aimpb-300 cursor-pointer">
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

      <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          className="h-4 w-4 rounded text-neon-500"
        />
        <span>{t.onboarding.isPublic}</span>
      </label>

      <button type="submit" className="biciora-btn-primary text-sm px-5 py-2.5">
        <Save className="h-4 w-4" />
        <span>{saved ? t.settings.saved : t.settings.save}</span>
      </button>
    </form>
  );
};
