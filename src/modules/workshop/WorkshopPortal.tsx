import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Edit3,
  Kanban,
  Link2,
  MessageCircle,
  Plus,
  Printer,
  Search,
  Settings,
  Tags,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { useAuth } from '../auth/AuthContext';
import { buildWhatsAppUrl, formatMoney } from '../../lib/format';
import type {
  Bike,
  BookingRequest,
  Customer,
  ServiceCatalogItem,
  WorkOrder,
  WorkOrderStatus,
  Workshop,
} from '../../types/domain';
import {
  deleteWorkOrder,
  subscribeOwnerCollection,
  subscribeOwnerWorkshops,
  updateWorkOrder,
} from './firestoreService';
import { WorkshopOnboarding } from './WorkshopOnboarding';
import { WorkOrderEditor } from './WorkOrderEditor';
import { OrderPrintModal } from './OrderPrintModal';
import { CustomersView } from './CustomersView';
import {
  BookingsInboxView,
  CatalogView,
  WorkshopSettingsView,
} from './CatalogAndSettingsViews';

type Tab = 'orders' | 'board' | 'customers' | 'catalog' | 'bookings' | 'settings';

const STATUS_BADGE: Record<WorkOrderStatus, string> = {
  created: 'bg-aimpb-500/15 text-aimpb-700 dark:text-aimpb-300 border border-aimpb-400/30',
  in_progress: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-400/30',
  waiting_parts: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-400/30',
  ready: 'bg-neon-400/20 text-neon-800 dark:text-neon-300 border border-neon-400/40',
  delivered: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700',
  cancelled: 'bg-red-500/15 text-red-700 dark:text-red-300 border border-red-400/30',
};

const BOARD_COLUMNS: WorkOrderStatus[] = ['created', 'in_progress', 'waiting_parts', 'ready'];

export const WorkshopPortal: React.FC = () => {
  const { t, locale } = useI18n();
  const { user, signIn, signingIn } = useAuth();

  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loadingWorkshops, setLoadingWorkshops] = useState(true);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [bikes, setBikes] = useState<Bike[]>([]);
  const [catalog, setCatalog] = useState<ServiceCatalogItem[]>([]);
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);

  const [activeTab, setActiveTab] = useState<Tab>('orders');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<WorkOrderStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'orders' | 'quotes'>('all');

  const [editorMode, setEditorMode] = useState<{
    open: boolean;
    order?: WorkOrder | null;
    isQuote?: boolean;
    prefill?: {
      customerName: string;
      customerPhone: string;
      bikeDescription: string;
      preferredDate: string;
      notes: string;
    } | null;
  }>({ open: false });

  const [printOrder, setPrintOrder] = useState<WorkOrder | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const workshop = workshops[0] || null;

  useEffect(() => {
    if (!user) {
      setWorkshops([]);
      setCustomers([]);
      setBikes([]);
      setCatalog([]);
      setOrders([]);
      setBookings([]);
      setLoadingWorkshops(false);
      return;
    }
    setLoadingWorkshops(true);
    const unsub = subscribeOwnerWorkshops(user.uid, (items) => {
      setWorkshops(items);
      setLoadingWorkshops(false);
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user || !workshop) {
      setCustomers([]);
      setBikes([]);
      setCatalog([]);
      setOrders([]);
      setBookings([]);
      return;
    }
    const u1 = subscribeOwnerCollection<Customer>('customers', user.uid, workshop.id, setCustomers);
    const u2 = subscribeOwnerCollection<Bike>('bikes', user.uid, workshop.id, setBikes);
    const u3 = subscribeOwnerCollection<ServiceCatalogItem>(
      'serviceCatalog',
      user.uid,
      workshop.id,
      setCatalog,
    );
    const u4 = subscribeOwnerCollection<WorkOrder>('workOrders', user.uid, workshop.id, setOrders);
    const u5 = subscribeOwnerCollection<BookingRequest>(
      'bookingRequests',
      user.uid,
      workshop.id,
      setBookings,
    );
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
  }, [user, workshop?.id]);

  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => b.orderNumber - a.orderNumber),
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedOrders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (typeFilter === 'orders' && o.isQuote) return false;
      if (typeFilter === 'quotes' && !o.isQuote) return false;
      if (!q) return true;
      const hay = `${o.orderNumber} ${o.trackingCode} ${o.customerName} ${o.bikeBrand} ${o.bikeModel} ${o.bikeSerial}`.toLowerCase();
      return hay.includes(q);
    });
  }, [sortedOrders, search, statusFilter, typeFilter]);

  const pendingBookingsCount = bookings.filter((b) => b.status === 'pending').length;

  const copyText = (text: string, id: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-10">
        <div className="relative overflow-hidden rounded-3xl bg-carbon-950 border border-slate-800 shadow-2xl text-white">
          <img
            src="/images/hero-workshop.webp"
            alt=""
            className="h-44 w-full object-cover opacity-55"
          />
          <div className="p-8 text-center space-y-5 -mt-10 relative">
            <div className="h-14 w-14 rounded-2xl bg-neon-400 text-carbon-950 flex items-center justify-center mx-auto shadow-neon">
              <Wrench className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-black">{t.nav.workshop}</h1>
            <p className="text-sm text-slate-300">{t.common.signInPrompt}</p>
            <button
              type="button"
              onClick={() => signIn()}
              disabled={signingIn}
              className="biciora-btn-primary px-6 py-3.5 text-sm"
            >
              <span>{signingIn ? t.common.loading : t.nav.signIn}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loadingWorkshops) {
    return (
      <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
        {t.common.loading}
      </div>
    );
  }

  if (!workshop) {
    return <WorkshopOnboarding ownerId={user.uid} />;
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const bookingUrl = `${origin}/booking/${workshop.slug}`;

  const renderOrderCard = (order: WorkOrder) => {
    const chkDone = order.checklist.filter((c) => c.checked).length;
    const chkTotal = order.checklist.length;
    const trackUrl = `${origin}/track/${order.trackingCode}`;
    const waText =
      locale === 'pt'
        ? `Olá ${order.customerName}, sua ${order.bikeBrand} ${order.bikeModel} (${order.trackingCode}) está com status: ${t.statuses[order.status]}. Acompanhe em tempo real: ${trackUrl}`
        : locale === 'en'
          ? `Hi ${order.customerName}, your ${order.bikeBrand} ${order.bikeModel} (${order.trackingCode}) is currently: ${t.statuses[order.status]}. Track live progress: ${trackUrl}`
          : `Hola ${order.customerName}, tu ${order.bikeBrand} ${order.bikeModel} (${order.trackingCode}) está en estado: ${t.statuses[order.status]}. Sigue el avance en tiempo real: ${trackUrl}`;

    return (
      <div
        key={order.id}
        className="biciora-card p-4 sm:p-5 space-y-3.5 hover:border-neon-400/50 transition"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                {order.isQuote ? t.orders.quote : t.orders.order} #{order.orderNumber}
              </span>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${STATUS_BADGE[order.status]}`}
              >
                {t.statuses[order.status]}
              </span>
              <span className="text-[11px] font-mono font-bold text-aimpb-700 dark:text-aimpb-300 bg-aimpb-500/10 border border-aimpb-400/25 px-2 py-0.5 rounded-md">
                {order.trackingCode}
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {order.customerName}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              <strong className="text-slate-800 dark:text-slate-200">
                {order.bikeBrand} {order.bikeModel}
              </strong>{' '}
              · {t.jobTypes[order.jobType]}
              {order.bikeSerial ? ` · ${t.orders.serial}: ${order.bikeSerial}` : ''}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {order.suggestedDeliveryDate && (
                <span className="text-[11px] font-bold bg-amber-500/15 border border-amber-400/30 text-amber-800 dark:text-amber-300 px-2.5 py-0.5 rounded-lg">
                  {t.orders.delivery}: {order.suggestedDeliveryDate}
                </span>
              )}
              {chkTotal > 0 && (
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-lg ${
                    chkDone === chkTotal
                      ? 'bg-neon-400/15 text-neon-800 dark:text-neon-300 border border-neon-400/30'
                      : 'bg-slate-100 dark:bg-carbon-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {chkDone === chkTotal ? t.orders.checklistDone : t.orders.checklistPending} (
                  {chkDone}/{chkTotal})
                </span>
              )}
            </div>
          </div>

          <div className="text-right space-y-1.5">
            <div className="text-base font-mono font-black text-slate-900 dark:text-neon-400">
              {formatMoney(order.totalAmount, workshop.currency, locale)}
            </div>
            {order.finalBalance > 0 && order.depositAmount > 0 && (
              <div className="text-xs text-amber-700 dark:text-amber-300 font-semibold">
                {t.orders.finalBalance}: {formatMoney(order.finalBalance, workshop.currency, locale)}
              </div>
            )}
            <select
              value={order.status}
              onChange={(e) =>
                updateWorkOrder(order.id, { status: e.target.value as WorkOrderStatus })
              }
              className="biciora-input px-2.5 py-1.5 text-xs font-bold"
            >
              {(['created', 'in_progress', 'waiting_parts', 'ready', 'delivered', 'cancelled'] as WorkOrderStatus[]).map(
                (st) => (
                  <option key={st} value={st}>
                    {t.statuses[st]}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setEditorMode({ open: true, order })}
            className="biciora-btn-ghost px-3 py-1.5 text-xs"
          >
            <Edit3 className="h-3.5 w-3.5" />
            {t.orders.edit}
          </button>

          <button
            type="button"
            onClick={() => setPrintOrder(order)}
            className="biciora-btn-ghost px-3 py-1.5 text-xs"
          >
            <Printer className="h-3.5 w-3.5" />
            {t.orders.print}
          </button>

          <button
            type="button"
            onClick={() => copyText(trackUrl, order.id)}
            className="biciora-btn-secondary px-3 py-1.5 text-xs"
          >
            {copiedId === order.id ? (
              <Check className="h-3.5 w-3.5 text-neon-500 dark:text-neon-400" />
            ) : (
              <Link2 className="h-3.5 w-3.5" />
            )}
            {copiedId === order.id ? t.orders.copied : t.orders.trackLink}
          </button>

          <a
            href={buildWhatsAppUrl(order.customerPhone, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 text-xs font-bold transition"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {t.orders.whatsapp}
          </a>

          {order.isQuote && (
            <button
              type="button"
              onClick={() => updateWorkOrder(order.id, { isQuote: false })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-aimpb-600 hover:bg-aimpb-500 text-white px-3 py-1.5 text-xs font-bold"
            >
              {t.orders.convertOrder}
            </button>
          )}

          {order.status !== 'ready' && order.status !== 'delivered' && (
            <button
              type="button"
              onClick={() => updateWorkOrder(order.id, { status: 'ready' })}
              className="biciora-btn-primary px-3 py-1.5 text-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t.orders.finish}
            </button>
          )}

          <button
            type="button"
            onClick={() => deleteWorkOrder(order.id)}
            className="ml-auto p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10"
            title={t.common.delete}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Workshop cockpit banner */}
      <div className="relative overflow-hidden rounded-2xl bg-carbon-900 border border-slate-800 p-4 sm:p-5 shadow-lg text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-aimpb-500/15 blur-2xl pointer-events-none" />
        <div className="relative space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-black text-white">{workshop.name}</h1>
            {workshop.aimpbCertified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-aimpb-500/20 border border-aimpb-400/40 px-2.5 py-0.5 text-[11px] font-bold text-aimpb-300">
                <Award className="h-3.5 w-3.5" />
                {t.directory.certifiedBadge}
              </span>
            )}
            <span className="text-xs font-mono font-bold bg-neon-400/15 text-neon-300 border border-neon-400/30 px-2 py-0.5 rounded-md">
              {workshop.currency}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {[workshop.city, workshop.country].filter(Boolean).join(', ')}
          </p>
        </div>

        <div className="relative flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl bg-carbon-950/90 border border-slate-700/90 px-3 py-1.5 text-xs">
            <span className="text-slate-400 hidden sm:inline">{t.orders.bookingLink}:</span>
            <span className="font-mono text-aimpb-300 truncate max-w-[180px] sm:max-w-[240px]">
              /booking/{workshop.slug}
            </span>
            <button
              type="button"
              onClick={() => copyText(bookingUrl, 'booking')}
              className="inline-flex items-center gap-1 rounded-lg bg-neon-400 hover:bg-neon-300 text-carbon-950 font-extrabold px-2.5 py-1"
            >
              {copiedId === 'booking' ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedId === 'booking' ? t.orders.copied : t.orders.copyLink}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: 'orders', label: t.nav.orders, icon: ClipboardList, badge: orders.length },
            { id: 'board', label: t.nav.board, icon: Kanban },
            { id: 'customers', label: t.nav.customers, icon: Users, badge: customers.length },
            { id: 'catalog', label: t.nav.catalog, icon: Tags },
            {
              id: 'bookings',
              label: t.nav.bookings,
              icon: CalendarClock,
              badge: pendingBookingsCount || undefined,
              highlight: pendingBookingsCount > 0,
            },
            { id: 'settings', label: t.nav.settings, icon: Settings },
          ] as Array<{
            id: Tab;
            label: string;
            icon: React.FC<{ className?: string }>;
            badge?: number;
            highlight?: boolean;
          }>
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id && !editorMode.open;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setEditorMode({ open: false });
                setActiveTab(tab.id);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold whitespace-nowrap transition ${
                active
                  ? 'bg-neon-400 text-carbon-950 shadow-neon'
                  : 'bg-white dark:bg-carbon-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-aimpb-400/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    tab.highlight
                      ? 'bg-amber-500 text-white'
                      : active
                        ? 'bg-carbon-950/20 text-carbon-950'
                        : 'bg-slate-100 dark:bg-carbon-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Editor or Active Tab */}
      {editorMode.open ? (
        <WorkOrderEditor
          ownerId={user.uid}
          workshop={workshop}
          customers={customers}
          bikes={bikes}
          catalog={catalog}
          allOrders={orders}
          initialOrder={editorMode.order}
          defaultIsQuote={editorMode.isQuote}
          prefillFromBooking={editorMode.prefill}
          onClose={() => setEditorMode({ open: false })}
          onSaved={() => {
            setEditorMode({ open: false });
            setActiveTab('orders');
          }}
        />
      ) : activeTab === 'orders' ? (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEditorMode({ open: true, isQuote: false })}
                className="biciora-btn-primary text-sm px-4 py-2.5"
              >
                <Plus className="h-4 w-4" />
                <span>{t.orders.newOrder}</span>
              </button>
              <button
                type="button"
                onClick={() => setEditorMode({ open: true, isQuote: true })}
                className="biciora-btn-secondary text-sm px-4 py-2.5"
              >
                <Plus className="h-4 w-4" />
                <span>{t.orders.newQuote}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 flex-1 md:justify-end">
              <div className="relative flex-1 md:max-w-xs">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.orders.searchPlaceholder}
                  className="w-full biciora-input pl-9 pr-3 py-2 text-xs"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as WorkOrderStatus | 'all')}
                className="biciora-input px-3 py-2 text-xs font-semibold"
              >
                <option value="all">{t.orders.allStatuses}</option>
                {(['created', 'in_progress', 'waiting_parts', 'ready', 'delivered', 'cancelled'] as WorkOrderStatus[]).map(
                  (st) => (
                    <option key={st} value={st}>
                      {t.statuses[st]}
                    </option>
                  ),
                )}
              </select>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | 'orders' | 'quotes')}
                className="biciora-input px-3 py-2 text-xs font-semibold"
              >
                <option value="all">{t.orders.allTypes}</option>
                <option value="orders">{t.orders.onlyOrders}</option>
                <option value="quotes">{t.orders.onlyQuotes}</option>
              </select>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="biciora-card p-10 text-center space-y-3">
              <Wrench className="h-10 w-10 text-aimpb-400/50 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.orders.emptyTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {t.orders.emptyDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-3">{filteredOrders.map(renderOrderCard)}</div>
          )}
        </div>
      ) : activeTab === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {BOARD_COLUMNS.map((colStatus) => {
            const colOrders = sortedOrders.filter((o) => !o.isQuote && o.status === colStatus);
            return (
              <div
                key={colStatus}
                className="rounded-2xl bg-slate-200/70 dark:bg-carbon-900/70 border border-slate-200 dark:border-slate-800 p-3 space-y-3 min-h-[320px]"
              >
                <div className="flex items-center justify-between px-1">
                  <span
                    className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${STATUS_BADGE[colStatus]}`}
                  >
                    {t.statuses[colStatus]}
                  </span>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {colOrders.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colOrders.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl bg-white dark:bg-carbon-950 border border-slate-200 dark:border-slate-800 p-3 shadow-sm space-y-2 hover:border-neon-400/40 transition"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        <span>#{o.orderNumber}</span>
                        <span className="font-mono text-aimpb-600 dark:text-aimpb-400">
                          {o.trackingCode}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {o.customerName}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        {o.bikeBrand} {o.bikeModel}
                      </div>
                      {o.assignedMechanic && (
                        <div className="text-[11px] text-slate-500">{o.assignedMechanic}</div>
                      )}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => setEditorMode({ open: true, order: o })}
                          className="text-xs font-bold text-neon-700 dark:text-neon-400 hover:underline"
                        >
                          {t.orders.edit}
                        </button>
                        <select
                          value={o.status}
                          onChange={(e) =>
                            updateWorkOrder(o.id, { status: e.target.value as WorkOrderStatus })
                          }
                          className="text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-carbon-900 text-slate-800 dark:text-slate-200 px-1.5 py-1"
                        >
                          {(['created', 'in_progress', 'waiting_parts', 'ready', 'delivered'] as WorkOrderStatus[]).map(
                            (st) => (
                              <option key={st} value={st}>
                                {t.statuses[st]}
                              </option>
                            ),
                          )}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : activeTab === 'customers' ? (
        <CustomersView
          ownerId={user.uid}
          workshop={workshop}
          customers={customers}
          bikes={bikes}
          orders={orders}
        />
      ) : activeTab === 'catalog' ? (
        <CatalogView ownerId={user.uid} workshop={workshop} catalog={catalog} />
      ) : activeTab === 'bookings' ? (
        <BookingsInboxView
          bookings={bookings}
          onConvertToOrder={(b) =>
            setEditorMode({
              open: true,
              isQuote: false,
              prefill: {
                customerName: b.cyclistName,
                customerPhone: b.cyclistPhone,
                bikeDescription: b.bikeDescription,
                preferredDate: b.preferredDate,
                notes: b.notes,
              },
            })
          }
        />
      ) : (
        <WorkshopSettingsView workshop={workshop} />
      )}

      {printOrder && (
        <OrderPrintModal
          workshop={workshop}
          order={printOrder}
          onClose={() => setPrintOrder(null)}
        />
      )}
    </div>
  );
};
