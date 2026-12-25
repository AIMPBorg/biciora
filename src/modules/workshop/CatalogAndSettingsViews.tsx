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
        <h2 className="text-xl font-extrabold text-slate-900">{t.catalog.title}</h2>
        <p className="text-sm text-slate-600">{t.catalog.subtitle}</p>
      </div>

      {/* Add new service */}
      <form
        onSubmit={handleAddService}
        className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-2.5"
      >
        <select
          value={newCat}
          onChange={(e) => setNewCat(e.target.value as ServiceCategoryId)}
          className="sm:col-span-3 rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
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
          className="sm:col-span-5 rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="number"
          min="0"
          value={newPrice}
          onChange={(e) => setNewPrice(e.target.value)}
          placeholder={`${t.catalog.basePrice} (${workshop.currency})`}
          className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-biciora-600 hover:bg-biciora-700 text-white text-sm font-bold py-2"
        >
          <Plus className="h-4 w-4" />
          {t.orders.add}
        </button>
      </form>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
            catFilter === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          {t.orders.allStatuses.replace('estados', 'sistemas')} ({catalog.length})
        </button>
        {SERVICE_CATEGORY_ORDER.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              catFilter === c
                ? 'bg-biciora-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {t.categories[c]}
          </button>
        ))}
      </div>

      {/* Editable service rows */}
      <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden">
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
                className="rounded text-biciora-600 h-4 w-4"
              />
              <div className="flex-1">
                <input
                  defaultValue={item.name}
                  onBlur={(e) => {
                    if (e.target.value.trim() && e.target.value.trim() !== item.name) {
                      updateCatalogItem(item.id, { name: e.target.value.trim() });
                    }
                  }}
                  className="w-full font-medium text-slate-900 bg-transparent focus:bg-slate-50 rounded px-1.5 py-0.5 outline-none"
                />
                <span className="text-[11px] font-bold uppercase text-slate-400 px-1.5">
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
                className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 text-right font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => deleteCatalogItem(item.id)}
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Default Checklist Editor */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900">{t.catalog.checklistTitle}</h3>
          <button
            type="button"
            onClick={handleSaveChecklist}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2"
          >
            <Save className="h-3.5 w-3.5" />
            {checkSaved ? t.settings.saved : t.catalog.saveChecklist}
          </button>
        </div>

        <div className="space-y-1.5">
          {checkItems.map((label, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
            >
              <span>{label}</span>
              <button
                type="button"
                onClick={() => setCheckItems((prev) => prev.filter((_, i) => i !== idx))}
                className="text-slate-400 hover:text-red-600"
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
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              if (!newCheck.trim()) return;
              setCheckItems((prev) => [...prev, newCheck.trim()]);
              setNewCheck('');
            }}
            className="rounded-xl bg-biciora-600 text-white text-xs font-bold px-4 py-2"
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
        <h2 className="text-xl font-extrabold text-slate-900">{t.bookings.title}</h2>
        <p className="text-sm text-slate-600">{t.bookings.subtitle}</p>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          {t.bookings.empty}
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-900">{b.cyclistName}</span>
                  <span className="text-xs font-mono text-slate-500">{b.cyclistPhone}</span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      b.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : b.status === 'confirmed'
                          ? 'bg-blue-100 text-blue-800'
                          : b.status === 'converted'
                            ? 'bg-biciora-100 text-biciora-800'
                            : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {t.bookings[b.status]}
                  </span>
                </div>
                <div className="text-sm text-slate-800 font-medium">{b.bikeDescription}</div>
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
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
                      className="inline-flex items-center gap-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-2"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {t.bookings.confirm}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.id, 'declined')}
                      className="rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-600 text-xs font-bold px-3 py-2"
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-biciora-600 hover:bg-biciora-700 text-white text-xs font-bold px-3.5 py-2"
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
    <form
      onSubmit={handleSave}
      className="max-w-2xl rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4"
    >
      <h2 className="text-xl font-extrabold text-slate-900">{t.settings.title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.onboarding.workshopName}
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.onboarding.slug}
          </label>
          <input
            required
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.onboarding.country}
          </label>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.onboarding.city}
          </label>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.onboarding.address}
          </label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.onboarding.phone}
          </label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.onboarding.whatsapp}
          </label>
          <input
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.onboarding.currency}
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.onboarding.hourlyRate}
          </label>
          <input
            type="number"
            min="0"
            value={hourlyRate}
            onChange={(e) => setHourlyRate(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-blue-50/70 border border-blue-200 p-4 space-y-2.5">
        <label className="flex items-center gap-2 text-sm font-bold text-blue-950 cursor-pointer">
          <input
            type="checkbox"
            checked={aimpbCertified}
            onChange={(e) => setAimpbCertified(e.target.checked)}
            className="h-4 w-4 rounded text-blue-600"
          />
          <Award className="h-4 w-4 text-blue-700" />
          <span>{t.onboarding.aimpbCertified}</span>
        </label>
        {aimpbCertified && (
          <input
            value={aimpbCertCode}
            onChange={(e) => setAimpbCertCode(e.target.value)}
            placeholder={t.onboarding.aimpbCertCode}
            className="w-full rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-sm"
          />
        )}
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          className="h-4 w-4 rounded text-biciora-600"
        />
        <span>{t.onboarding.isPublic}</span>
      </label>

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-xl bg-biciora-600 hover:bg-biciora-700 text-white text-sm font-bold px-5 py-2.5"
      >
        <Save className="h-4 w-4" />
        <span>{saved ? t.settings.saved : t.settings.save}</span>
      </button>
    </form>
  );
};
