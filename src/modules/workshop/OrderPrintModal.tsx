import React from 'react';
import { Award, Printer, X } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { formatMoney } from '../../lib/format';
import type { WorkOrder, Workshop } from '../../types/domain';

interface Props {
  workshop: Workshop;
  order: WorkOrder;
  onClose: () => void;
}

export const OrderPrintModal: React.FC<Props> = ({ workshop, order, onClose }) => {
  const { t, locale } = useI18n();

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden print-container my-auto">
        <div className="no-print flex items-center justify-between px-6 py-3 bg-slate-900 text-white">
          <span className="text-sm font-bold">
            {order.isQuote ? t.orders.quote : t.orders.order} #{order.orderNumber} ·{' '}
            {order.trackingCode}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-biciora-500 hover:bg-biciora-600 text-white text-xs font-bold px-3.5 py-2"
            >
              <Printer className="h-4 w-4" />
              {t.orders.print}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6 text-slate-900 max-h-[80vh] overflow-y-auto print:max-h-none">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-2xl font-black">{workshop.name}</h2>
              <p className="text-xs text-slate-600">
                {[workshop.address, workshop.city, workshop.country].filter(Boolean).join(' · ')}
              </p>
              {workshop.phone && <p className="text-xs text-slate-600">{workshop.phone}</p>}
              {workshop.aimpbCertified && (
                <div className="inline-flex items-center gap-1 mt-1.5 text-xs font-bold text-blue-800">
                  <Award className="h-3.5 w-3.5" />
                  <span>
                    {t.directory.certifiedBadge}{' '}
                    {workshop.aimpbCertCode ? `(${workshop.aimpbCertCode})` : ''}
                  </span>
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="text-xs uppercase font-bold text-slate-500">
                {order.isQuote ? t.orders.quote : t.orders.order} #{order.orderNumber}
              </div>
              <div className="text-lg font-mono font-black text-biciora-700">
                {order.trackingCode}
              </div>
              <div className="text-xs text-slate-500">{order.createdAt.slice(0, 10)}</div>
              <div className="text-xs font-bold text-slate-800 mt-0.5">
                {t.statuses[order.status]}
              </div>
            </div>
          </div>

          {/* Customer & Bike */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div className="space-y-1">
              <div className="font-bold uppercase text-slate-500">{t.orders.customerSection}</div>
              <div className="font-bold text-sm">{order.customerName}</div>
              <div>{order.customerPhone}</div>
              {order.assignedMechanic && (
                <div>
                  {t.orders.mechanic}: <strong>{order.assignedMechanic}</strong>
                </div>
              )}
            </div>
            <div className="space-y-1">
              <div className="font-bold uppercase text-slate-500">{t.orders.bikeSection}</div>
              <div className="font-bold text-sm">
                {order.bikeBrand} {order.bikeModel} {order.bikeYear ? `(${order.bikeYear})` : ''}
              </div>
              <div>{t.jobTypes[order.jobType]}</div>
              {order.bikeSerial && (
                <div className="font-mono">
                  {t.orders.serial}: {order.bikeSerial}
                </div>
              )}
              {order.suggestedDeliveryDate && (
                <div>
                  {t.orders.delivery}: <strong>{order.suggestedDeliveryDate}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Tasks */}
          {order.tasks.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase text-slate-500">{t.orders.tasksSection}</h3>
              <table className="w-full text-xs border-collapse">
                <tbody>
                  {order.tasks.map((tk) => (
                    <tr key={tk.id} className="border-b border-slate-100">
                      <td className="py-2 pr-2 font-medium">{tk.name}</td>
                      <td className="py-2 text-right font-mono font-bold">
                        {formatMoney(tk.price, workshop.currency, locale)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Parts */}
          {order.parts.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase text-slate-500">{t.orders.partsSection}</h3>
              <table className="w-full text-xs border-collapse">
                <tbody>
                  {order.parts.map((p) => (
                    <tr key={p.id} className="border-b border-slate-100">
                      <td className="py-2 pr-2">
                        {p.name} × {p.qty}
                      </td>
                      <td className="py-2 text-right font-mono font-bold">
                        {formatMoney(p.qty * p.unitPrice, workshop.currency, locale)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Technical setup */}
          {(order.forkSetup?.brand || order.shockSetup?.brand || order.motorSetup?.brand) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {order.forkSetup?.brand && (
                <div className="border border-slate-200 rounded-xl p-3">
                  <div className="font-bold">{t.orders.forkSetup}</div>
                  <div>
                    {order.forkSetup.brand} {order.forkSetup.model} ({order.forkSetup.serialNumber})
                  </div>
                  <div className="font-mono mt-1">
                    PSI:{order.forkSetup.psi || '-'} | LSC:{order.forkSetup.lsc || '-'} | HSC:
                    {order.forkSetup.hsc || '-'} | LSR:{order.forkSetup.lsr || '-'} | HSR:
                    {order.forkSetup.hsr || '-'}
                  </div>
                </div>
              )}
              {order.shockSetup?.brand && (
                <div className="border border-slate-200 rounded-xl p-3">
                  <div className="font-bold">{t.orders.shockSetup}</div>
                  <div>
                    {order.shockSetup.brand} {order.shockSetup.model} ({order.shockSetup.serialNumber})
                  </div>
                  <div className="font-mono mt-1">
                    PSI:{order.shockSetup.psi || '-'} | LSC:{order.shockSetup.lsc || '-'} | HSC:
                    {order.shockSetup.hsc || '-'} | LSR:{order.shockSetup.lsr || '-'} | HSR:
                    {order.shockSetup.hsr || '-'}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Notes & Proposed */}
          {order.mechanicNotes && (
            <div className="text-xs border border-slate-200 rounded-xl p-3">
              <div className="font-bold mb-1">{t.orders.notesSection}</div>
              <p className="whitespace-pre-line text-slate-700">{order.mechanicNotes}</p>
            </div>
          )}
          {order.proposedMaintenance && (
            <div className="text-xs border border-biciora-200 bg-biciora-50/50 rounded-xl p-3">
              <div className="font-bold mb-1 text-biciora-900">{t.orders.proposedSection}</div>
              <p className="whitespace-pre-line text-biciora-900">{order.proposedMaintenance}</p>
            </div>
          )}

          {/* Totals */}
          <div className="border-t border-slate-200 pt-4 text-sm space-y-1 max-w-xs ml-auto">
            <div className="flex justify-between">
              <span>{t.orders.subtotalServices}</span>
              <span className="font-mono">
                {formatMoney(order.subtotalServices, workshop.currency, locale)}
              </span>
            </div>
            {order.totalDiscounts > 0 && (
              <div className="flex justify-between text-amber-700">
                <span>{t.orders.totalDiscounts}</span>
                <span className="font-mono">
                  -{formatMoney(order.totalDiscounts, workshop.currency, locale)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span>{t.orders.subtotalParts}</span>
              <span className="font-mono">
                {formatMoney(order.subtotalParts, workshop.currency, locale)}
              </span>
            </div>
            <div className="flex justify-between font-bold border-t border-slate-200 pt-1">
              <span>{t.orders.totalAmount}</span>
              <span className="font-mono">
                {formatMoney(order.totalAmount, workshop.currency, locale)}
              </span>
            </div>
            {order.depositAmount > 0 && (
              <div className="flex justify-between text-xs">
                <span>{t.orders.depositAmount}</span>
                <span className="font-mono">
                  -{formatMoney(order.depositAmount, workshop.currency, locale)}
                </span>
              </div>
            )}
            <div className="flex justify-between font-black text-base text-biciora-700">
              <span>{t.orders.finalBalance}</span>
              <span className="font-mono">
                {formatMoney(order.finalBalance, workshop.currency, locale)}
              </span>
            </div>
          </div>

          <div className="text-[10px] text-center text-slate-400 pt-4 border-t border-slate-100">
            Biciora · {t.brand.initiative} (www.aimpb.org)
          </div>
        </div>
      </div>
    </div>
  );
};
