import React, { useMemo, useState } from 'react';
import { Bike as BikeIcon, History, Plus, Search, Trash2, UserPlus } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { formatMoney } from '../../lib/format';
import type { Bike, Customer, JobType, WorkOrder, Workshop } from '../../types/domain';
import { createBike, createCustomer, deleteBike, deleteCustomer } from './firestoreService';

interface Props {
  ownerId: string;
  workshop: Workshop;
  customers: Customer[];
  bikes: Bike[];
  orders: WorkOrder[];
}

export const CustomersView: React.FC<Props> = ({
  ownerId,
  workshop,
  customers,
  bikes,
  orders,
}) => {
  const { t, locale } = useI18n();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cNotes, setCNotes] = useState('');

  const [showNewBike, setShowNewBike] = useState(false);
  const [bType, setBType] = useState<JobType>('bicycle');
  const [bBrand, setBBrand] = useState('');
  const [bModel, setBModel] = useState('');
  const [bSerial, setBSerial] = useState('');
  const [bYear, setBYear] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q),
    );
  }, [customers, search]);

  const selectedCustomer = customers.find((c) => c.id === selectedId) || filtered[0] || null;
  const selectedBikes = bikes.filter((b) => b.customerId === selectedCustomer?.id);
  const selectedOrders = orders.filter((o) => o.customerId === selectedCustomer?.id);

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cPhone.trim()) return;
    const id = await createCustomer(ownerId, workshop.id, {
      name: cName,
      phone: cPhone,
      email: cEmail,
      notes: cNotes,
    });
    setSelectedId(id);
    setCName('');
    setCPhone('');
    setCEmail('');
    setCNotes('');
    setShowNewCustomer(false);
  };

  const handleAddBike = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !bBrand.trim() || !bModel.trim()) return;
    await createBike(ownerId, workshop.id, {
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      type: bType,
      brand: bBrand,
      model: bModel,
      serialNumber: bSerial,
      year: bYear,
      color: '',
      notes: '',
    });
    setBBrand('');
    setBModel('');
    setBSerial('');
    setBYear('');
    setShowNewBike(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-slate-900">{t.customers.title}</h2>
        <button
          type="button"
          onClick={() => setShowNewCustomer((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-biciora-600 hover:bg-biciora-700 text-white text-sm font-bold px-4 py-2.5"
        >
          <UserPlus className="h-4 w-4" />
          <span>{t.customers.newCustomer}</span>
        </button>
      </div>

      {showNewCustomer && (
        <form
          onSubmit={handleAddCustomer}
          className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <input
            required
            placeholder={`${t.orders.customerName} *`}
            value={cName}
            onChange={(e) => setCName(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <input
            required
            placeholder={`${t.orders.customerPhone} *`}
            value={cPhone}
            onChange={(e) => setCPhone(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <input
            type="email"
            placeholder={t.customers.email}
            value={cEmail}
            onChange={(e) => setCEmail(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <input
            placeholder={t.customers.notes}
            value={cNotes}
            onChange={(e) => setCNotes(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewCustomer(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold"
            >
              {t.orders.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-slate-900 text-white px-4 py-2 text-xs font-bold"
            >
              {t.customers.save}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Customer list */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.customers.searchPlaceholder}
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
            />
          </div>

          <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
            {filtered.map((c) => {
              const active = selectedCustomer?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full text-left px-3 py-3 rounded-xl transition ${
                    active ? 'bg-biciora-50 border border-biciora-200' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="font-bold text-sm text-slate-900">{c.name}</div>
                  <div className="text-xs text-slate-500">
                    {c.phone} {c.email ? `· ${c.email}` : ''}
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="py-8 text-center text-xs text-slate-400">
                {t.customers.noHistory}
              </div>
            )}
          </div>
        </div>

        {/* Customer detail */}
        <div className="lg:col-span-7 space-y-4">
          {selectedCustomer ? (
            <>
              <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {selectedCustomer.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedCustomer.phone}
                      {selectedCustomer.email ? ` · ${selectedCustomer.email}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      deleteCustomer(selectedCustomer.id);
                      setSelectedId(null);
                    }}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                    title={t.common.delete}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Bikes */}
                <div className="space-y-2.5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <BikeIcon className="h-4 w-4" />
                      {t.customers.bikes} ({selectedBikes.length})
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowNewBike((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-800"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {t.customers.newBike}
                    </button>
                  </div>

                  {showNewBike && (
                    <form
                      onSubmit={handleAddBike}
                      className="grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 border border-slate-200"
                    >
                      <select
                        value={bType}
                        onChange={(e) => setBType(e.target.value as JobType)}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      >
                        <option value="bicycle">{t.jobTypes.bicycle}</option>
                        <option value="ebike_motor">{t.jobTypes.ebike_motor}</option>
                        <option value="fork">{t.jobTypes.fork}</option>
                        <option value="shock">{t.jobTypes.shock}</option>
                        <option value="wheel">{t.jobTypes.wheel}</option>
                      </select>
                      <input
                        required
                        placeholder={`${t.orders.brand} *`}
                        value={bBrand}
                        onChange={(e) => setBBrand(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        required
                        placeholder={`${t.orders.model} *`}
                        value={bModel}
                        onChange={(e) => setBModel(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        placeholder={t.orders.serial}
                        value={bSerial}
                        onChange={(e) => setBSerial(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                      />
                      <input
                        placeholder={t.orders.year}
                        value={bYear}
                        onChange={(e) => setBYear(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-biciora-600 text-white text-xs font-bold py-1.5"
                      >
                        {t.customers.save}
                      </button>
                    </form>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedBikes.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900">
                            {b.brand} {b.model} {b.year ? `(${b.year})` : ''}
                          </div>
                          <div className="text-slate-500 font-mono">
                            {t.jobTypes[b.type]}
                            {b.serialNumber ? ` · S/N ${b.serialNumber}` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteBike(b.id)}
                          className="text-slate-400 hover:text-red-600 p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* History */}
                <div className="space-y-2.5 border-t border-slate-100 pt-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <History className="h-4 w-4" />
                    {t.customers.history} ({selectedOrders.length})
                  </h4>
                  {selectedOrders.length === 0 ? (
                    <p className="text-xs text-slate-400">{t.customers.noHistory}</p>
                  ) : (
                    <div className="space-y-2">
                      {selectedOrders.map((o) => (
                        <div
                          key={o.id}
                          className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <div className="font-bold text-slate-900">
                              #{o.orderNumber} · {o.bikeBrand} {o.bikeModel}
                            </div>
                            <div className="text-slate-500">
                              {o.createdAt.slice(0, 10)} · {t.statuses[o.status]} · {o.trackingCode}
                            </div>
                          </div>
                          <div className="font-mono font-bold text-slate-800">
                            {formatMoney(o.totalAmount, workshop.currency, locale)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-xs text-slate-400">
              {t.customers.noHistory}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
