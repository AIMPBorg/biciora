import React, { useMemo, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronRight,
  History,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { SERVICE_CATEGORY_ORDER } from '../../data/defaultCatalog';
import {
  compressImageToDataUrl,
  formatMoney,
  generateTrackingCode,
} from '../../lib/format';
import type {
  Bike,
  ChecklistItem,
  Customer,
  JobType,
  MotorSetup,
  ServiceCatalogItem,
  ServiceCategoryId,
  SuspensionSetup,
  WorkOrder,
  WorkOrderPart,
  WorkOrderStatus,
  WorkOrderTask,
  Workshop,
} from '../../types/domain';
import {
  createBike,
  createCustomer,
  createWorkOrder,
  updateWorkOrder,
} from './firestoreService';

const JOB_TYPES: JobType[] = ['bicycle', 'bike_sale', 'ebike_motor', 'shock', 'fork', 'wheel'];
const STATUSES: WorkOrderStatus[] = [
  'created',
  'in_progress',
  'waiting_parts',
  'ready',
  'delivered',
  'cancelled',
];

const EMPTY_SUSPENSION: SuspensionSetup = {
  serialNumber: '',
  brand: '',
  model: '',
  psi: '',
  lsc: '',
  hsc: '',
  lsr: '',
  hsr: '',
};

const EMPTY_MOTOR: MotorSetup = {
  serialNumber: '',
  brand: '',
  model: '',
  firmwareVersion: '',
};

interface Props {
  ownerId: string;
  workshop: Workshop;
  customers: Customer[];
  bikes: Bike[];
  catalog: ServiceCatalogItem[];
  allOrders: WorkOrder[];
  initialOrder?: WorkOrder | null;
  defaultIsQuote?: boolean;
  prefillFromBooking?: {
    customerName: string;
    customerPhone: string;
    bikeDescription: string;
    preferredDate: string;
    notes: string;
  } | null;
  onClose: () => void;
  onSaved: () => void;
}

export const WorkOrderEditor: React.FC<Props> = ({
  ownerId,
  workshop,
  customers,
  bikes,
  catalog,
  allOrders,
  initialOrder,
  defaultIsQuote = false,
  prefillFromBooking = null,
  onClose,
  onSaved,
}) => {
  const { t, locale } = useI18n();
  const isEditing = Boolean(initialOrder);

  const [isQuote, setIsQuote] = useState(initialOrder ? initialOrder.isQuote : defaultIsQuote);
  const [jobType, setJobType] = useState<JobType>(initialOrder?.jobType || 'bicycle');
  const [status, setStatus] = useState<WorkOrderStatus>(initialOrder?.status || 'created');

  const [customerId, setCustomerId] = useState(initialOrder?.customerId || '');
  const [customerName, setCustomerName] = useState(
    initialOrder?.customerName || prefillFromBooking?.customerName || '',
  );
  const [customerPhone, setCustomerPhone] = useState(
    initialOrder?.customerPhone || prefillFromBooking?.customerPhone || '',
  );

  const [bikeId, setBikeId] = useState(initialOrder?.bikeId || '');
  const [bikeBrand, setBikeBrand] = useState(
    initialOrder?.bikeBrand || (prefillFromBooking?.bikeDescription?.split(' ')[0] ?? ''),
  );
  const [bikeModel, setBikeModel] = useState(
    initialOrder?.bikeModel ||
      (prefillFromBooking?.bikeDescription?.split(' ').slice(1).join(' ') ?? ''),
  );
  const [bikeSerial, setBikeSerial] = useState(initialOrder?.bikeSerial || '');
  const [bikeYear, setBikeYear] = useState(initialOrder?.bikeYear || '');

  const [assignedMechanic, setAssignedMechanic] = useState(initialOrder?.assignedMechanic || '');
  const [suggestedDeliveryDate, setSuggestedDeliveryDate] = useState(
    initialOrder?.suggestedDeliveryDate ||
      prefillFromBooking?.preferredDate ||
      new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
  );

  const [laborDiscountPct, setLaborDiscountPct] = useState(
    String(initialOrder?.laborDiscountPct ?? 0),
  );
  const [billByHour, setBillByHour] = useState(Boolean(initialOrder?.billByHour));
  const [hoursWorked, setHoursWorked] = useState(String(initialOrder?.hoursWorked ?? 1));
  const [hourlyRate, setHourlyRate] = useState(
    String(initialOrder?.hourlyRate ?? workshop.hourlyRate ?? 0),
  );

  const [tasks, setTasks] = useState<WorkOrderTask[]>(initialOrder?.tasks || []);
  const [parts, setParts] = useState<WorkOrderPart[]>(initialOrder?.parts || []);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(() => {
    if (initialOrder?.checklist?.length) return initialOrder.checklist;
    return (workshop.checklistTemplates || []).map((label, idx) => ({
      id: `chk_${idx}`,
      label,
      checked: false,
    }));
  });

  const [forkSetup, setForkSetup] = useState<SuspensionSetup>(
    initialOrder?.forkSetup || { ...EMPTY_SUSPENSION },
  );
  const [shockSetup, setShockSetup] = useState<SuspensionSetup>(
    initialOrder?.shockSetup || { ...EMPTY_SUSPENSION },
  );
  const [motorSetup, setMotorSetup] = useState<MotorSetup>(
    initialOrder?.motorSetup || { ...EMPTY_MOTOR },
  );

  const [mechanicNotes, setMechanicNotes] = useState(
    initialOrder?.mechanicNotes || prefillFromBooking?.notes || '',
  );
  const [proposedMaintenance, setProposedMaintenance] = useState(
    initialOrder?.proposedMaintenance || '',
  );
  const [photos, setPhotos] = useState<string[]>(initialOrder?.photos || []);
  const [depositAmount, setDepositAmount] = useState(String(initialOrder?.depositAmount ?? 0));

  // UI accordion states
  const [taskSearch, setTaskSearch] = useState('');
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    maintenance: true,
    brakes: true,
  });
  const [customTaskCat, setCustomTaskCat] = useState<ServiceCategoryId>('maintenance');
  const [customTaskName, setCustomTaskName] = useState('');
  const [customTaskPrice, setCustomTaskPrice] = useState('');

  const [newPartName, setNewPartName] = useState('');
  const [newPartQty, setNewPartQty] = useState('1');
  const [newPartPrice, setNewPartPrice] = useState('');

  const [showSerialHistory, setShowSerialHistory] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const customerBikes = useMemo(
    () => bikes.filter((b) => (customerId ? b.customerId === customerId : true)),
    [bikes, customerId],
  );

  const serialHistory = useMemo(() => {
    const clean = bikeSerial.trim().toLowerCase();
    if (!clean) return [];
    return allOrders.filter(
      (o) => o.id !== initialOrder?.id && o.bikeSerial?.trim().toLowerCase() === clean,
    );
  }, [allOrders, bikeSerial, initialOrder?.id]);

  const activeCatalog = useMemo(() => {
    const q = taskSearch.trim().toLowerCase();
    return catalog.filter((item) => {
      if (!item.active) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (t.categories[item.category] || '').toLowerCase().includes(q)
      );
    });
  }, [catalog, taskSearch, t.categories]);

  const toggleCatalogTask = (item: ServiceCatalogItem) => {
    const exists = tasks.find((tk) => tk.catalogId === item.id);
    if (exists) {
      setTasks((prev) => prev.filter((tk) => tk.catalogId !== item.id));
    } else {
      setTasks((prev) => [
        ...prev,
        {
          id: `tk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          catalogId: item.id,
          category: item.category,
          name: item.name,
          price: item.basePrice,
          completed: false,
          isCustom: false,
        },
      ]);
    }
  };

  const addCustomTask = () => {
    if (!customTaskName.trim()) return;
    setTasks((prev) => [
      ...prev,
      {
        id: `tk_custom_${Date.now()}`,
        category: customTaskCat,
        name: customTaskName.trim(),
        price: Number(customTaskPrice || 0),
        completed: false,
        isCustom: true,
      },
    ]);
    setCustomTaskName('');
    setCustomTaskPrice('');
  };

  const addPart = () => {
    if (!newPartName.trim()) return;
    setParts((prev) => [
      ...prev,
      {
        id: `pt_${Date.now()}`,
        name: newPartName.trim(),
        qty: Math.max(1, Number(newPartQty || 1)),
        unitPrice: Math.max(0, Number(newPartPrice || 0)),
      },
    ]);
    setNewPartName('');
    setNewPartQty('1');
    setNewPartPrice('');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, Math.max(0, 6 - photos.length));
    for (const file of files) {
      try {
        const compressed = await compressImageToDataUrl(file, 900, 0.7);
        setPhotos((prev) => (prev.length < 6 ? [...prev, compressed] : prev));
      } catch {
        // skip unreadable file
      }
    }
    e.target.value = '';
  };

  // Cost calculation
  const subtotalServices = useMemo(() => {
    const tasksSum = tasks.reduce((acc, tk) => acc + Number(tk.price || 0), 0);
    if (billByHour) {
      return Number(hoursWorked || 0) * Number(hourlyRate || 0);
    }
    return tasksSum;
  }, [tasks, billByHour, hoursWorked, hourlyRate]);

  const discountPct = Math.min(100, Math.max(0, Number(laborDiscountPct || 0)));
  const totalDiscounts = Math.round((subtotalServices * discountPct) / 100);
  const subtotalParts = parts.reduce(
    (acc, p) => acc + Number(p.qty || 1) * Number(p.unitPrice || 0),
    0,
  );
  const totalAmount = Math.max(0, subtotalServices - totalDiscounts + subtotalParts);
  const deposit = Math.max(0, Number(depositAmount || 0));
  const finalBalance = Math.max(0, totalAmount - deposit);

  const hasSetupData = (s: SuspensionSetup) =>
    Boolean(s.brand || s.model || s.serialNumber || s.psi || s.lsc || s.hsc || s.lsr || s.hsr);
  const hasMotorData = (m: MotorSetup) =>
    Boolean(m.brand || m.model || m.serialNumber || m.firmwareVersion);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !bikeBrand.trim() || !bikeModel.trim()) {
      setError('Completa cliente, marca y modelo.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      let resolvedCustomerId = customerId;
      if (!resolvedCustomerId) {
        resolvedCustomerId = await createCustomer(ownerId, workshop.id, {
          name: customerName.trim(),
          phone: customerPhone.trim() || '-',
          email: '',
          notes: '',
        });
      }

      let resolvedBikeId = bikeId;
      if (!resolvedBikeId) {
        resolvedBikeId = await createBike(ownerId, workshop.id, {
          customerId: resolvedCustomerId,
          customerName: customerName.trim(),
          type: jobType,
          brand: bikeBrand.trim(),
          model: bikeModel.trim(),
          serialNumber: bikeSerial.trim(),
          year: bikeYear.trim(),
          color: '',
          notes: '',
        });
      }

      const payload = {
        orderNumber: initialOrder?.orderNumber || Number(workshop.nextOrderNumber || 1),
        trackingCode: initialOrder?.trackingCode || generateTrackingCode(),
        isQuote,
        jobType,
        status,
        customerId: resolvedCustomerId,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        bikeId: resolvedBikeId,
        bikeBrand: bikeBrand.trim(),
        bikeModel: bikeModel.trim(),
        bikeSerial: bikeSerial.trim(),
        bikeYear: bikeYear.trim(),
        assignedMechanic: assignedMechanic.trim(),
        suggestedDeliveryDate,
        laborDiscountPct: discountPct,
        billByHour,
        hoursWorked: Number(hoursWorked || 0),
        hourlyRate: Number(hourlyRate || 0),
        tasks,
        parts,
        checklist,
        ...(hasSetupData(forkSetup) ? { forkSetup } : {}),
        ...(hasSetupData(shockSetup) ? { shockSetup } : {}),
        ...(hasMotorData(motorSetup) ? { motorSetup } : {}),
        mechanicNotes: mechanicNotes.trim(),
        proposedMaintenance: proposedMaintenance.trim(),
        photos,
        subtotalServices,
        totalDiscounts,
        subtotalParts,
        totalAmount,
        depositAmount: deposit,
        finalBalance,
      };

      if (initialOrder) {
        await updateWorkOrder(initialOrder.id, payload);
      } else {
        await createWorkOrder(ownerId, workshop, payload);
      }

      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving work order');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
        <div>
          <h2 className="text-lg font-extrabold">
            {isEditing
              ? `${t.orders.edit} #${initialOrder?.orderNumber}`
              : isQuote
                ? t.orders.newQuote
                : t.orders.newOrder}
          </h2>
          {initialOrder?.trackingCode && (
            <span className="text-xs font-mono text-biciora-300">{initialOrder.trackingCode}</span>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-xl hover:bg-white/10 text-slate-300"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-7">
        {/* Job type selector */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              {t.orders.jobTypePrompt}
            </h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isQuote}
                onChange={(e) => setIsQuote(e.target.checked)}
                className="rounded text-biciora-600"
              />
              <span>{t.orders.quote}</span>
            </label>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {JOB_TYPES.map((jt) => (
              <button
                key={jt}
                type="button"
                onClick={() => setJobType(jt)}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                  jobType === jt
                    ? 'border-biciora-600 bg-biciora-50 text-biciora-800 ring-2 ring-biciora-500/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {t.jobTypes[jt]}
              </button>
            ))}
          </div>
        </section>

        {/* Customer & Bike */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer */}
          <div className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-900">{t.orders.customerSection}</h3>
            {customers.length > 0 && (
              <select
                value={customerId}
                onChange={(e) => {
                  const id = e.target.value;
                  setCustomerId(id);
                  const found = customers.find((c) => c.id === id);
                  if (found) {
                    setCustomerName(found.name);
                    setCustomerPhone(found.phone);
                    setBikeId('');
                  }
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">{t.orders.newCustomerInline}</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.orders.customerName} *
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.orders.customerPhone}
                </label>
                <input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+57 300..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.orders.mechanic}
                </label>
                <input
                  value={assignedMechanic}
                  onChange={(e) => setAssignedMechanic(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.orders.delivery}
                </label>
                <input
                  type="date"
                  value={suggestedDeliveryDate}
                  onChange={(e) => setSuggestedDeliveryDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Bike / Component */}
          <div className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-900">{t.orders.bikeSection}</h3>
            {customerBikes.length > 0 && (
              <select
                value={bikeId}
                onChange={(e) => {
                  const id = e.target.value;
                  setBikeId(id);
                  const found = customerBikes.find((b) => b.id === id);
                  if (found) {
                    setBikeBrand(found.brand);
                    setBikeModel(found.model);
                    setBikeSerial(found.serialNumber);
                    setBikeYear(found.year);
                  }
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">{t.orders.selectBike}</option>
                {customerBikes.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.brand} {b.model} {b.serialNumber ? `· ${b.serialNumber}` : ''}
                  </option>
                ))}
              </select>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.orders.brand} *
                </label>
                <input
                  required
                  value={bikeBrand}
                  onChange={(e) => setBikeBrand(e.target.value)}
                  placeholder="Specialized / Trek / GW"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.orders.model} *
                </label>
                <input
                  required
                  value={bikeModel}
                  onChange={(e) => setBikeModel(e.target.value)}
                  placeholder="Epic / Flamma / Marlin"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.orders.serial}
                </label>
                <div className="flex gap-1.5">
                  <input
                    value={bikeSerial}
                    onChange={(e) => setBikeSerial(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                  />
                  {serialHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowSerialHistory((v) => !v)}
                      title={t.orders.viewHistory}
                      className="px-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold flex items-center gap-1 shrink-0"
                    >
                      <History className="h-3.5 w-3.5" />
                      {serialHistory.length}
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.orders.year}
                  </label>
                  <input
                    value={bikeYear}
                    onChange={(e) => setBikeYear(e.target.value)}
                    placeholder="2025"
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Estado</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as WorkOrderStatus)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-semibold"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {t.statuses[st]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {showSerialHistory && serialHistory.length > 0 && (
              <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 space-y-1.5 text-xs">
                <div className="font-bold text-blue-900">
                  {t.customers.history} ({bikeSerial})
                </div>
                {serialHistory.map((h) => (
                  <div key={h.id} className="flex justify-between text-blue-800">
                    <span>
                      #{h.orderNumber} · {h.createdAt.slice(0, 10)} · {h.tasks.length} tareas
                    </span>
                    <span className="font-semibold">
                      {formatMoney(h.totalAmount, workshop.currency, locale)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Service Catalog & Tasks */}
        <section className="rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-extrabold text-slate-900">{t.orders.tasksSection}</h3>
            <span className="text-xs font-bold bg-biciora-100 text-biciora-800 px-3 py-1 rounded-full">
              {tasks.length} · {formatMoney(subtotalServices, workshop.currency, locale)}
            </span>
          </div>

          {/* Discount & hourly billing */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.orders.laborDiscount}
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={laborDiscountPct}
                onChange={(e) => setLaborDiscountPct(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
              />
              <p className="text-[11px] text-slate-500 mt-0.5">{t.orders.laborDiscountHint}</p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.orders.billByHour}
              </label>
              <select
                value={billByHour ? 'yes' : 'no'}
                onChange={(e) => setBillByHour(e.target.value === 'yes')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
              >
                <option value="no">{t.common.no}</option>
                <option value="yes">{t.common.yes}</option>
              </select>
            </div>
            {billByHour && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.orders.hoursWorked}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.25"
                    value={hoursWorked}
                    onChange={(e) => setHoursWorked(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.orders.hourlyRate}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Search catalog */}
          <input
            type="text"
            value={taskSearch}
            onChange={(e) => setTaskSearch(e.target.value)}
            placeholder={t.orders.searchTask}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />

          {/* 11-category accordion */}
          <div className="space-y-2">
            {SERVICE_CATEGORY_ORDER.map((catId) => {
              const catItems = activeCatalog.filter((i) => i.category === catId);
              const selectedCount = tasks.filter((tk) => tk.category === catId).length;
              if (taskSearch.trim() && catItems.length === 0) return null;
              const isOpen = Boolean(openCategories[catId] || taskSearch.trim());

              return (
                <div key={catId} className="rounded-xl border border-slate-200 overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenCategories((prev) => ({ ...prev, [catId]: !prev[catId] }))
                    }
                    className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-left"
                  >
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-slate-500" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-slate-500" />
                      )}
                      {t.categories[catId]}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {selectedCount}/{catItems.length}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="p-3 space-y-3 bg-white">
                      {/* Specialized technical setup forms inside Fork / Shock / Motor */}
                      {catId === 'fork' && (
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                          <div className="text-xs font-bold text-slate-700">
                            {t.orders.forkSetup}
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <input
                              placeholder={t.orders.serial}
                              value={forkSetup.serialNumber}
                              onChange={(e) =>
                                setForkSetup({ ...forkSetup, serialNumber: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.brand}
                              value={forkSetup.brand}
                              onChange={(e) =>
                                setForkSetup({ ...forkSetup, brand: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.model}
                              value={forkSetup.model}
                              onChange={(e) =>
                                setForkSetup({ ...forkSetup, model: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.psi}
                              value={forkSetup.psi}
                              onChange={(e) => setForkSetup({ ...forkSetup, psi: e.target.value })}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.lsc}
                              value={forkSetup.lsc}
                              onChange={(e) => setForkSetup({ ...forkSetup, lsc: e.target.value })}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.hsc}
                              value={forkSetup.hsc}
                              onChange={(e) => setForkSetup({ ...forkSetup, hsc: e.target.value })}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.lsr}
                              value={forkSetup.lsr}
                              onChange={(e) => setForkSetup({ ...forkSetup, lsr: e.target.value })}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.hsr}
                              value={forkSetup.hsr}
                              onChange={(e) => setForkSetup({ ...forkSetup, hsr: e.target.value })}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        </div>
                      )}

                      {catId === 'shock' && (
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                          <div className="text-xs font-bold text-slate-700">
                            {t.orders.shockSetup}
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <input
                              placeholder={t.orders.serial}
                              value={shockSetup.serialNumber}
                              onChange={(e) =>
                                setShockSetup({ ...shockSetup, serialNumber: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.brand}
                              value={shockSetup.brand}
                              onChange={(e) =>
                                setShockSetup({ ...shockSetup, brand: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.model}
                              value={shockSetup.model}
                              onChange={(e) =>
                                setShockSetup({ ...shockSetup, model: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.psi}
                              value={shockSetup.psi}
                              onChange={(e) =>
                                setShockSetup({ ...shockSetup, psi: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.lsc}
                              value={shockSetup.lsc}
                              onChange={(e) =>
                                setShockSetup({ ...shockSetup, lsc: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.hsc}
                              value={shockSetup.hsc}
                              onChange={(e) =>
                                setShockSetup({ ...shockSetup, hsc: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.lsr}
                              value={shockSetup.lsr}
                              onChange={(e) =>
                                setShockSetup({ ...shockSetup, lsr: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.hsr}
                              value={shockSetup.hsr}
                              onChange={(e) =>
                                setShockSetup({ ...shockSetup, hsr: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        </div>
                      )}

                      {catId === 'ebike_motor' && (
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                          <div className="text-xs font-bold text-slate-700">
                            {t.orders.motorSetup}
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <input
                              placeholder={t.orders.serial}
                              value={motorSetup.serialNumber}
                              onChange={(e) =>
                                setMotorSetup({ ...motorSetup, serialNumber: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.brand}
                              value={motorSetup.brand}
                              onChange={(e) =>
                                setMotorSetup({ ...motorSetup, brand: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.model}
                              value={motorSetup.model}
                              onChange={(e) =>
                                setMotorSetup({ ...motorSetup, model: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder={t.orders.firmware}
                              value={motorSetup.firmwareVersion || ''}
                              onChange={(e) =>
                                setMotorSetup({ ...motorSetup, firmwareVersion: e.target.value })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {catItems.map((item) => {
                          const checked = tasks.some((tk) => tk.catalogId === item.id);
                          return (
                            <label
                              key={item.id}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs cursor-pointer transition ${
                                checked
                                  ? 'border-biciora-500 bg-biciora-50/70 text-slate-900 font-semibold'
                                  : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleCatalogTask(item)}
                                  className="rounded text-biciora-600 h-4 w-4"
                                />
                                <span>{item.name}</span>
                              </span>
                              <span className="font-mono font-bold text-slate-600 shrink-0">
                                {formatMoney(item.basePrice, workshop.currency, locale)}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add custom task */}
          <div className="rounded-xl border border-dashed border-slate-300 p-3.5 space-y-2.5">
            <div className="text-xs font-bold text-slate-700">{t.orders.addCustomTask}</div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <select
                value={customTaskCat}
                onChange={(e) => setCustomTaskCat(e.target.value as ServiceCategoryId)}
                className="sm:col-span-3 rounded-lg border border-slate-300 px-2.5 py-2 text-xs bg-white"
              >
                {SERVICE_CATEGORY_ORDER.map((c) => (
                  <option key={c} value={c}>
                    {t.categories[c]}
                  </option>
                ))}
              </select>
              <input
                value={customTaskName}
                onChange={(e) => setCustomTaskName(e.target.value)}
                placeholder={t.orders.customTaskName}
                className="sm:col-span-5 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                min="0"
                value={customTaskPrice}
                onChange={(e) => setCustomTaskPrice(e.target.value)}
                placeholder={t.orders.customTaskPrice}
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={addCustomTask}
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-2"
              >
                <Plus className="h-3.5 w-3.5" />
                {t.orders.add}
              </button>
            </div>
          </div>

          {/* Selected tasks editable list */}
          {tasks.length > 0 && (
            <div className="space-y-1.5">
              {tasks.map((tk) => (
                <div
                  key={tk.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs"
                >
                  <label className="flex items-center gap-2 font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tk.completed}
                      onChange={(e) =>
                        setTasks((prev) =>
                          prev.map((item) =>
                            item.id === tk.id ? { ...item, completed: e.target.checked } : item,
                          ),
                        )
                      }
                      className="rounded text-biciora-600 h-4 w-4"
                    />
                    <span className={tk.completed ? 'line-through text-slate-400' : ''}>
                      {tk.name}
                    </span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={tk.price}
                      onChange={(e) =>
                        setTasks((prev) =>
                          prev.map((item) =>
                            item.id === tk.id ? { ...item, price: Number(e.target.value || 0) } : item,
                          ),
                        )
                      }
                      className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-1 text-right font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setTasks((prev) => prev.filter((item) => item.id !== tk.id))}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Parts & Checklist */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Parts */}
          <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">{t.orders.partsSection}</h3>
            <div className="grid grid-cols-12 gap-2">
              <input
                value={newPartName}
                onChange={(e) => setNewPartName(e.target.value)}
                placeholder={t.orders.partName}
                className="col-span-6 rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
              />
              <input
                type="number"
                min="1"
                value={newPartQty}
                onChange={(e) => setNewPartQty(e.target.value)}
                placeholder={t.orders.qty}
                className="col-span-2 rounded-lg border border-slate-300 px-2 py-2 text-xs text-center"
              />
              <input
                type="number"
                min="0"
                value={newPartPrice}
                onChange={(e) => setNewPartPrice(e.target.value)}
                placeholder={t.orders.unitPrice}
                className="col-span-2 rounded-lg border border-slate-300 px-2 py-2 text-xs"
              />
              <button
                type="button"
                onClick={addPart}
                className="col-span-2 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            {parts.length > 0 && (
              <div className="space-y-1.5">
                {parts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span>
                      {p.name} × {p.qty}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold">
                        {formatMoney(p.qty * p.unitPrice, workshop.currency, locale)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setParts((prev) => prev.filter((item) => item.id !== p.id))}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Checklist */}
          <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900">{t.orders.checklistSection}</h3>
            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {checklist.map((item) => (
                <label
                  key={item.id}
                  className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-50 text-xs text-slate-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={(e) =>
                      setChecklist((prev) =>
                        prev.map((c) => (c.id === item.id ? { ...c, checked: e.target.checked } : c)),
                      )
                    }
                    className="rounded text-biciora-600 h-4 w-4"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </section>

        {/* Notes, Proposed maintenance & Photos */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t.orders.notesSection}
              </label>
              <textarea
                rows={3}
                value={mechanicNotes}
                onChange={(e) => setMechanicNotes(e.target.value)}
                placeholder={t.orders.notesPlaceholder}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t.orders.proposedSection}
              </label>
              <textarea
                rows={3}
                value={proposedMaintenance}
                onChange={(e) => setProposedMaintenance(e.target.value)}
                placeholder={t.orders.proposedPlaceholder}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">{t.orders.photosSection}</label>
                {photos.length < 6 && (
                  <label className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                    <Camera className="h-3.5 w-3.5" />
                    <span>{t.orders.uploadPhoto}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              {photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {photos.map((src, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={src}
                        alt={`Photo ${idx + 1}`}
                        className="h-20 w-full object-cover rounded-xl border border-slate-200"
                      />
                      <button
                        type="button"
                        onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 bg-slate-900/75 text-white rounded-full p-1"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Cost summary */}
          <div className="rounded-2xl bg-slate-900 text-white p-5 space-y-3 h-fit">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              {t.orders.summarySection}
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-300">{t.orders.subtotalServices}</span>
                <span className="font-mono">
                  {formatMoney(subtotalServices, workshop.currency, locale)}
                </span>
              </div>
              <div className="flex justify-between text-amber-300">
                <span>
                  {t.orders.totalDiscounts} ({discountPct}%)
                </span>
                <span className="font-mono">
                  -{formatMoney(totalDiscounts, workshop.currency, locale)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">{t.orders.subtotalParts}</span>
                <span className="font-mono">
                  {formatMoney(subtotalParts, workshop.currency, locale)}
                </span>
              </div>
              <div className="border-t border-slate-700 pt-2 flex justify-between font-bold text-base">
                <span>{t.orders.totalAmount}</span>
                <span className="font-mono">
                  {formatMoney(totalAmount, workshop.currency, locale)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-slate-300">{t.orders.depositAmount}</span>
                <input
                  type="number"
                  min="0"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-32 rounded-lg bg-slate-800 border border-slate-700 px-3 py-1.5 text-right font-mono text-white text-sm"
                />
              </div>
              <div className="border-t border-slate-700 pt-3 flex justify-between items-center text-lg font-extrabold text-biciora-400">
                <span>{t.orders.finalBalance}</span>
                <span className="font-mono">
                  {formatMoney(finalBalance, workshop.currency, locale)}
                </span>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl bg-red-500/20 border border-red-400/40 p-2.5 text-xs text-red-200">
                {error}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-200 text-sm font-semibold py-3"
              >
                {t.orders.cancel}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-biciora-500 hover:bg-biciora-600 text-white text-sm font-bold py-3 transition disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? t.common.loading : t.orders.saveOrder}</span>
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
};
