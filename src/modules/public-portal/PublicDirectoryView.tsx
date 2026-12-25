import React, { useEffect, useState } from 'react';
import { Award, Calendar, CheckCircle2, MapPin, Phone, Search, X } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import type { PublicWorkshop } from '../../types/domain';

export const PublicDirectoryView: React.FC<{ initialBookingSlug?: string }> = ({
  initialBookingSlug = '',
}) => {
  const { t } = useI18n();
  const [workshops, setWorkshops] = useState<PublicWorkshop[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [onlyCertified, setOnlyCertified] = useState(false);

  const [bookingWorkshop, setBookingWorkshop] = useState<PublicWorkshop | null>(null);
  const [cyclistName, setCyclistName] = useState('');
  const [cyclistPhone, setCyclistPhone] = useState('');
  const [cyclistEmail, setCyclistEmail] = useState('');
  const [bikeDescription, setBikeDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState(
    () => new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  );
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);
  const [bookingErr, setBookingErr] = useState<string | null>(null);

  const loadWorkshops = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (onlyCertified) params.set('certified', 'true');
      const res = await fetch(`/api/public/workshops?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setWorkshops(json.workshops || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkshops();
  }, [onlyCertified]);

  useEffect(() => {
    if (!initialBookingSlug) return;
    fetch(`/api/public/workshops/${encodeURIComponent(initialBookingSlug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.workshop) {
          setBookingWorkshop(json.workshop);
        }
      })
      .catch(() => {});
  }, [initialBookingSlug]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingWorkshop) return;
    setSubmitting(true);
    setBookingErr(null);
    try {
      const res = await fetch('/api/public/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workshopSlug: bookingWorkshop.slug,
          cyclistName,
          cyclistPhone,
          cyclistEmail,
          bikeDescription,
          preferredDate,
          notes,
        }),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        setBookingErr(errJson.error || 'Error');
        return;
      }
      setBookingDone(true);
    } catch {
      setBookingErr('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetBookingModal = () => {
    setBookingWorkshop(null);
    setBookingDone(false);
    setBookingErr(null);
    setCyclistName('');
    setCyclistPhone('');
    setCyclistEmail('');
    setBikeDescription('');
    setNotes('');
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t.directory.title}</h1>
          <p className="text-sm text-slate-600">{t.directory.subtitle}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadWorkshops()}
              placeholder={t.directory.searchPlaceholder}
              className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-biciora-500 focus:ring-2 focus:ring-biciora-500/20 outline-none"
            />
          </div>
          <button
            type="button"
            onClick={loadWorkshops}
            className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-5 py-2.5"
          >
            {t.tracker.searchBtn}
          </button>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer select-none px-2">
            <input
              type="checkbox"
              checked={onlyCertified}
              onChange={(e) => setOnlyCertified(e.target.checked)}
              className="rounded border-slate-300 text-biciora-600 focus:ring-biciora-500 h-4 w-4"
            />
            <span>{t.directory.onlyCertified}</span>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">{t.common.loading}</div>
      ) : workshops.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-slate-500 text-sm">
          {t.directory.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {workshops.map((w) => (
            <div
              key={w.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-biciora-300 transition"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{w.name}</h2>
                  {w.aimpbCertified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-bold text-blue-800 shrink-0">
                      <Award className="h-3.5 w-3.5" />
                      {t.directory.certifiedBadge}
                    </span>
                  )}
                </div>

                <div className="text-sm text-slate-600 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>
                    {[w.city, w.country].filter(Boolean).join(', ')}
                    {w.address ? ` · ${w.address}` : ''}
                  </span>
                </div>

                {w.phone && (
                  <div className="text-sm text-slate-600 flex items-center gap-1.5">
                    <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>{w.phone}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setBookingWorkshop(w);
                  setBookingDone(false);
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-biciora-600 hover:bg-biciora-700 text-white text-sm font-bold py-2.5 transition"
              >
                <Calendar className="h-4 w-4" />
                <span>{t.directory.bookNow}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Online booking modal */}
      {bookingWorkshop && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {t.directory.bookingTitle} {bookingWorkshop.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {[bookingWorkshop.city, bookingWorkshop.country].filter(Boolean).join(', ')}
                </p>
              </div>
              <button
                type="button"
                onClick={resetBookingModal}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {bookingDone ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="h-12 w-12 text-biciora-600 mx-auto" />
                <p className="text-sm font-medium text-slate-700">{t.directory.bookingSuccess}</p>
                <button
                  type="button"
                  onClick={resetBookingModal}
                  className="rounded-xl bg-slate-900 text-white text-sm font-bold px-5 py-2.5"
                >
                  {t.common.close}
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.directory.yourName} *
                  </label>
                  <input
                    required
                    value={cyclistName}
                    onChange={(e) => setCyclistName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.directory.yourPhone} *
                    </label>
                    <input
                      required
                      value={cyclistPhone}
                      onChange={(e) => setCyclistPhone(e.target.value)}
                      placeholder="+57 300 000 0000"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.directory.preferredDate} *
                    </label>
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.directory.yourEmail}
                  </label>
                  <input
                    type="email"
                    value={cyclistEmail}
                    onChange={(e) => setCyclistEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.directory.bikeDesc} *
                  </label>
                  <input
                    required
                    value={bikeDescription}
                    onChange={(e) => setBikeDescription(e.target.value)}
                    placeholder="Specialized Epic · Servicio horquilla 50h y frenos"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.customers.notes}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                {bookingErr && (
                  <div role="alert" className="text-xs text-red-700 bg-red-50 rounded-lg p-2.5">
                    {bookingErr}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={resetBookingModal}
                    className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700"
                  >
                    {t.orders.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-biciora-600 hover:bg-biciora-700 text-white text-sm font-bold px-5 py-2.5 disabled:opacity-50"
                  >
                    {submitting ? t.common.loading : t.directory.sendRequest}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
