import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  MessageCircle,
  Search,
  Wrench,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { buildWhatsAppUrl, formatMoney } from '../../lib/format';
import type { PublicTrackingInfo, WorkOrderStatus } from '../../types/domain';

const TIMELINE_STEPS: WorkOrderStatus[] = [
  'created',
  'in_progress',
  'waiting_parts',
  'ready',
  'delivered',
];

export const PublicTrackerView: React.FC<{ initialCode?: string }> = ({ initialCode = '' }) => {
  const { t, locale } = useI18n();
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PublicTrackingInfo | null>(null);

  const fetchTracking = async (searchCode: string) => {
    const cleaned = searchCode.trim().toUpperCase();
    if (!cleaned) return;
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch(`/api/public/track/${encodeURIComponent(cleaned)}`);
      if (!res.ok) {
        setError(t.tracker.notFound);
        return;
      }
      const json = await res.json();
      setData(json.tracking);
    } catch {
      setError(t.tracker.notFound);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      fetchTracking(initialCode);
    }
  }, [initialCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracking(code);
  };

  const currentStepIdx = data ? TIMELINE_STEPS.indexOf(data.status) : -1;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      <div className="relative overflow-hidden rounded-3xl bg-carbon-950 border border-slate-800 shadow-xl">
        <img
          src="/images/card-ebike-wheel.webp"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-carbon-950 via-carbon-950/90 to-carbon-950/60" />

        <div className="relative p-6 sm:p-8 space-y-5 text-white">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-aimpb-500/20 border border-aimpb-400/40 text-aimpb-300 flex items-center justify-center">
              <Search className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight">{t.tracker.title}</h1>
              <p className="text-xs sm:text-sm text-slate-300">{t.tracker.subtitle}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder={t.tracker.placeholder}
              className="flex-1 rounded-xl border border-slate-700 bg-carbon-900/90 px-4 py-3 text-base font-mono uppercase text-white placeholder:text-slate-500 focus:border-neon-400 focus:ring-2 focus:ring-neon-400/20 outline-none"
            />
            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="biciora-btn-primary px-6 py-3 text-sm"
            >
              {loading ? t.common.loading : t.tracker.searchBtn}
            </button>
          </form>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-4 py-3 text-sm text-amber-200"
            >
              {error}
            </div>
          )}
        </div>
      </div>

      {data && (
        <div className="biciora-card p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold bg-slate-100 dark:bg-carbon-800 text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-lg">
                  {data.trackingCode}
                </span>
                <span className="text-xs font-extrabold bg-neon-400/20 border border-neon-500/40 text-neon-800 dark:text-neon-300 px-2.5 py-1 rounded-lg">
                  {t.statuses[data.status] || data.status}
                </span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-2">
                {data.bikeBrand} {data.bikeModel} {data.bikeYear ? `(${data.bikeYear})` : ''}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                {t.tracker.workshop}:{' '}
                <strong className="text-slate-900 dark:text-white">{data.workshop.name}</strong>
                {data.workshop.city ? ` · ${data.workshop.city}` : ''}
              </p>
              {data.workshop.aimpbCertified && (
                <span className="inline-flex items-center gap-1.5 mt-2 rounded-full bg-aimpb-500/15 border border-aimpb-400/40 px-3 py-1 text-xs font-bold text-aimpb-700 dark:text-aimpb-300">
                  <Award className="h-3.5 w-3.5" />
                  {t.directory.certifiedBadge}
                  {data.workshop.aimpbCertCode ? ` · ${data.workshop.aimpbCertCode}` : ''}
                </span>
              )}
            </div>

            {data.suggestedDeliveryDate && (
              <div className="rounded-xl bg-aimpb-500/10 border border-aimpb-400/30 px-4 py-2.5 text-right">
                <div className="text-xs font-semibold text-aimpb-700 dark:text-aimpb-300">
                  {t.orders.delivery}
                </div>
                <div className="text-sm font-black text-slate-900 dark:text-white">
                  {data.suggestedDeliveryDate}
                </div>
              </div>
            )}
          </div>

          {/* Status timeline */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {TIMELINE_STEPS.map((st, idx) => {
              const done = currentStepIdx >= idx && data.status !== 'cancelled';
              const active = data.status === st;
              return (
                <div
                  key={st}
                  className={`rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition ${
                    active
                      ? 'border-neon-400 bg-neon-400/20 text-neon-800 dark:text-neon-300 shadow-neon'
                      : done
                        ? 'border-aimpb-400/40 bg-aimpb-500/10 text-aimpb-700 dark:text-aimpb-300'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-carbon-950 text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {t.statuses[st]}
                </div>
              );
            })}
          </div>

          {/* Checklist progress */}
          {data.checklistTotal > 0 && (
            <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-carbon-950 border border-slate-200 dark:border-slate-800 px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <ClipboardCheck className="h-4 w-4 text-neon-600 dark:text-neon-400" />
                <span>{t.tracker.checklistProgress}</span>
              </div>
              <span className="text-sm font-mono font-bold text-neon-700 dark:text-neon-400">
                {data.checklistDone} / {data.checklistTotal}
              </span>
            </div>
          )}

          {/* Tasks */}
          {data.tasks.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <Wrench className="h-4 w-4 text-aimpb-400" />
                {t.tracker.tasks}
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
                {data.tasks.map((task, idx) => (
                  <div key={idx} className="flex items-center justify-between px-4 py-3 text-sm">
                    <div className="flex items-center gap-2.5">
                      {task.completed ? (
                        <CheckCircle2 className="h-4 w-4 text-neon-600 dark:text-neon-400 shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-300 dark:text-slate-600 shrink-0" />
                      )}
                      <span
                        className={
                          task.completed
                            ? 'text-slate-900 dark:text-white font-semibold'
                            : 'text-slate-700 dark:text-slate-300'
                        }
                      >
                        {task.name}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                      {formatMoney(task.price, data.workshop.currency, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Parts */}
          {data.parts.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.tracker.parts}
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
                {data.parts.map((part, idx) => (
                  <div key={idx} className="flex items-center justify-between px-4 py-2.5 text-sm">
                    <span className="text-slate-700 dark:text-slate-300">
                      {part.name} × {part.qty}
                    </span>
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                      {formatMoney(part.qty * part.unitPrice, data.workshop.currency, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Suspension / E-bike technical setup */}
          {(data.forkSetup?.brand || data.shockSetup?.brand || data.motorSetup?.brand) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.forkSetup?.brand && (
                <div className="rounded-xl border border-aimpb-500/30 bg-aimpb-500/5 p-4 text-xs space-y-1">
                  <div className="font-bold text-aimpb-700 dark:text-aimpb-300">
                    {t.orders.forkSetup}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">
                    {data.forkSetup.brand} {data.forkSetup.model}{' '}
                    {data.forkSetup.serialNumber ? `· S/N ${data.forkSetup.serialNumber}` : ''}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1 text-slate-800 dark:text-neon-300 font-mono">
                    {data.forkSetup.psi && <span>PSI: {data.forkSetup.psi}</span>}
                    {data.forkSetup.lsc && <span>LSC: {data.forkSetup.lsc}</span>}
                    {data.forkSetup.hsc && <span>HSC: {data.forkSetup.hsc}</span>}
                    {data.forkSetup.lsr && <span>LSR: {data.forkSetup.lsr}</span>}
                    {data.forkSetup.hsr && <span>HSR: {data.forkSetup.hsr}</span>}
                  </div>
                </div>
              )}
              {data.shockSetup?.brand && (
                <div className="rounded-xl border border-aimpb-500/30 bg-aimpb-500/5 p-4 text-xs space-y-1">
                  <div className="font-bold text-aimpb-700 dark:text-aimpb-300">
                    {t.orders.shockSetup}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">
                    {data.shockSetup.brand} {data.shockSetup.model}{' '}
                    {data.shockSetup.serialNumber ? `· S/N ${data.shockSetup.serialNumber}` : ''}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1 text-slate-800 dark:text-neon-300 font-mono">
                    {data.shockSetup.psi && <span>PSI: {data.shockSetup.psi}</span>}
                    {data.shockSetup.lsc && <span>LSC: {data.shockSetup.lsc}</span>}
                    {data.shockSetup.hsc && <span>HSC: {data.shockSetup.hsc}</span>}
                    {data.shockSetup.lsr && <span>LSR: {data.shockSetup.lsr}</span>}
                    {data.shockSetup.hsr && <span>HSR: {data.shockSetup.hsr}</span>}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Notes & Proposed */}
          {data.mechanicNotes && (
            <div className="rounded-xl bg-slate-50 dark:bg-carbon-950 border border-slate-200 dark:border-slate-800 p-4 text-sm">
              <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">
                {t.orders.notesSection}
              </div>
              <p className="text-slate-600 dark:text-slate-400 whitespace-pre-line">
                {data.mechanicNotes}
              </p>
            </div>
          )}

          {data.proposedMaintenance && (
            <div className="rounded-xl bg-neon-400/10 border border-neon-500/30 p-4 text-sm">
              <div className="font-bold text-neon-800 dark:text-neon-300 mb-1">
                {t.tracker.proposed}
              </div>
              <p className="text-slate-700 dark:text-slate-200 whitespace-pre-line">
                {data.proposedMaintenance}
              </p>
            </div>
          )}

          {/* Photos */}
          {data.photos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {data.photos.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`Work ${i + 1}`}
                  className="h-32 w-full object-cover rounded-xl border border-slate-200 dark:border-slate-700"
                />
              ))}
            </div>
          )}

          {/* Totals & WhatsApp */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-5">
            <div className="space-y-1 text-sm">
              <div className="text-slate-600 dark:text-slate-400">
                {t.orders.totalAmount}:{' '}
                <strong className="font-mono text-slate-900 dark:text-white">
                  {formatMoney(data.totalAmount, data.workshop.currency, locale)}
                </strong>
              </div>
              {data.depositAmount > 0 && (
                <div className="text-slate-600 dark:text-slate-400">
                  {t.orders.depositAmount}:{' '}
                  <strong className="font-mono">
                    {formatMoney(data.depositAmount, data.workshop.currency, locale)}
                  </strong>
                </div>
              )}
              <div className="text-lg font-black text-neon-700 dark:text-neon-400 font-mono">
                {t.orders.finalBalance}:{' '}
                {formatMoney(data.finalBalance, data.workshop.currency, locale)}
              </div>
            </div>

            {data.workshop.whatsapp && (
              <a
                href={buildWhatsAppUrl(
                  data.workshop.whatsapp,
                  `Hola ${data.workshop.name}, consulto por mi orden ${data.trackingCode} (${data.bikeBrand} ${data.bikeModel}).`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="biciora-btn-primary px-5 py-3 text-sm"
              >
                <MessageCircle className="h-5 w-5" />
                <span>{t.tracker.contactWorkshop}</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
