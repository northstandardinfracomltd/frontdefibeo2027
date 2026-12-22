import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Clock, Globe, Video, X } from 'lucide-react';
import type { TranslationContent } from '../i18n/translations';

interface BookingCardProps {
  t: TranslationContent['booking'];
  highlightPulse?: boolean;
  onClose?: () => void;
}

const FR_WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const FR_MONTHS = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];
const FR_FULL_WEEKDAYS = [
  'Dimanche',
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
];

// Créneaux d'1h le matin entre 9h30 et 12h30 (9h30-10h30, 10h30-11h30, 11h30-12h30)
const MORNING_SLOTS = ['09:30', '10:30', '11:30'];

function isTueToFri(dayOfWeek: number): boolean {
  // 2 = Mardi, 3 = Mercredi, 4 = Jeudi, 5 = Vendredi
  return dayOfWeek >= 2 && dayOfWeek <= 5;
}

const RECIPIENT_EMAIL = 'roesch.ronan@gmail.com';
const DEFAULT_BOOKING_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbwLeQ014XtGqQKqnwf2dYtJ-SSr4GgOdVbj7BkE_UBs2imbS3NFcO23LkKYyC3issO-zw/exec';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`;

export const BookingCard: React.FC<BookingCardProps> = ({
  t,
  highlightPulse = false,
  onClose,
}) => {
  const [viewYear, setViewYear] = useState(2027);
  const [viewMonth, setViewMonth] = useState(0); // 0 = Janvier
  const [selectedDay, setSelectedDay] = useState(12); // Mardi 12 Janvier 2027
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestCompany, setGuestCompany] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [formError, setFormError] = useState('');

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{ day: number | null; available: boolean }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, available: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth, d);
      const dayOfWeek = date.getDay();
      const isAllowedDay = isTueToFri(dayOfWeek);
      const isAfterCutoff =
        viewYear > 2027 ||
        (viewYear === 2027 && viewMonth > 0) ||
        (viewYear === 2027 && viewMonth === 0 && d >= 12);
      cells.push({ day: d, available: isAllowedDay && isAfterCutoff });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const findFirstAvailableDay = (year: number, month: number): number => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const minDay = year === 2027 && month === 0 ? 12 : 1;
    for (let d = minDay; d <= daysInMonth; d++) {
      if (isTueToFri(new Date(year, month, d).getDay())) {
        return d;
      }
    }
    return minDay;
  };

  const handlePrevMonth = () => {
    if (viewYear === 2027 && viewMonth === 0) return;
    let nextMonth = viewMonth - 1;
    let nextYear = viewYear;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    }
    setViewMonth(nextMonth);
    setViewYear(nextYear);
    setSelectedDay(findFirstAvailableDay(nextYear, nextMonth));
    setSelectedSlot(null);
    setIsConfirmed(false);
  };

  const handleNextMonth = () => {
    let nextMonth = viewMonth + 1;
    let nextYear = viewYear;
    if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
    setViewMonth(nextMonth);
    setViewYear(nextYear);
    setSelectedDay(findFirstAvailableDay(nextYear, nextMonth));
    setSelectedSlot(null);
    setIsConfirmed(false);
  };

  const selectedDateObj = new Date(viewYear, viewMonth, selectedDay);
  const weekdayLabel = FR_FULL_WEEKDAYS[selectedDateObj.getDay()];
  const monthLabel = FR_MONTHS[viewMonth];
  const formattedDate = `${weekdayLabel} ${selectedDay} ${monthLabel}`;

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || isSubmitting) return;

    const cleanName = guestName.trim();
    const cleanPhone = guestPhone.trim();
    const cleanEmail = guestEmail.trim();
    const cleanCompany = guestCompany.trim();
    const digitCount = cleanPhone.replace(/\D/g, '').length;
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

    if (!cleanCompany) {
      setFormError('Veuillez renseigner le nom de votre entreprise.');
      return;
    }
    if (digitCount < 8) {
      setFormError('Veuillez renseigner un numéro de téléphone mobile valide.');
      return;
    }
    if (!emailValid) {
      setFormError('Veuillez renseigner une adresse email valide.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    const payload = {
      recipient: RECIPIENT_EMAIL,
      date: `${formattedDate} ${viewYear}`,
      slot: selectedSlot,
      duration: '1 h',
      timezone: 'GMT+1 Paris',
      platform: t.platform,
      name: cleanName,
      company: cleanCompany,
      phone: cleanPhone,
      email: cleanEmail,
      submittedAt: new Date().toISOString(),
    };

    try {
      const webhookUrl =
        (import.meta.env.VITE_BOOKING_WEBHOOK_URL as string | undefined)?.trim() ||
        DEFAULT_BOOKING_WEBHOOK_URL;

      if (webhookUrl) {
        // Google Apps Script Web App endpoint (text/plain avoids CORS preflight issues)
        await fetch(webhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        });
      } else {
        const res = await fetch(FORMSUBMIT_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            _subject: `Réservation d’appel Defibeo — ${cleanCompany} (${formattedDate} ${selectedSlot})`,
            _replyto: cleanEmail,
            _template: 'table',
            _captcha: 'false',
            Date_RDV: `${formattedDate} ${viewYear}`,
            Creneau_RDV: `${selectedSlot} (1 h — GMT+1 Paris)`,
            Nom: cleanName || '—',
            Entreprise: cleanCompany,
            Email: cleanEmail,
            Telephone: cleanPhone,
          }),
        });

        if (!res.ok) {
          throw new Error('HTTP_ERROR');
        }
      }

      setIsConfirmed(true);
    } catch {
      setFormError(
        'Impossible d’envoyer la demande pour le moment. Veuillez réessayer.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="booking-card"
      className={`defibeo-booking-card w-full sm:max-w-[540px] flex-1 sm:flex-initial min-h-[100dvh] sm:min-h-0 bg-white overflow-hidden transition-all duration-300 ${
        highlightPulse
          ? 'ring-4 ring-[#769EFF]/45 shadow-[0_24px_60px_rgba(0,0,0,0.42)]'
          : 'shadow-[0_22px_54px_rgba(0,0,0,0.34)]'
      }`}
    >
      {/* Call Overview & Meta — sans line-divider au-dessus du calendrier */}
      <div className="px-5 sm:px-7 pt-6 pb-2 space-y-3.5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-spezial text-[18px] leading-[1.3] font-normal text-[#111111]">
              {t.reserveLine1} {t.reserveLine2}
            </h2>
            <p className="mt-1.5 text-[16px] leading-[1.48] text-[#4B5563]">
              {t.description}
            </p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la fenêtre de réservation"
              className="btn-defibeo-flat-icon defibeo-vitrine-left-focusable w-[40px] h-[40px] rounded-full flex items-center justify-center shrink-0"
            >
              <X className="w-5 h-5" strokeWidth={2} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[16px] text-[#374151]">
          <div className="inline-flex items-center gap-2 min-h-[44px]">
            <Clock className="w-[18px] h-[18px] text-[#6B7280] shrink-0" strokeWidth={1.8} />
            <span>1 h</span>
          </div>
          <div className="inline-flex items-center gap-2 min-h-[44px]">
            <Video className="w-[18px] h-[18px] text-[#6B7280] shrink-0" strokeWidth={1.8} />
            <span>{t.platform}</span>
          </div>
          <div className="inline-flex items-center gap-2 min-h-[44px]">
            <Globe className="w-[18px] h-[18px] text-[#6B7280] shrink-0" strokeWidth={1.8} />
            <span>GMT+1 Paris</span>
          </div>
        </div>
      </div>

      {/* Interactive Calendar (Français, Mardi à Vendredi uniquement) */}
      <div className="px-5 sm:px-7 py-5 border-b border-[#EEF0F4]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[18px] font-semibold text-[#111827] tracking-[-0.01em]">
            {monthLabel} {viewYear}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={viewYear === 2027 && viewMonth === 0}
              aria-label="Mois précédent"
              className="btn-defibeo-flat-icon defibeo-vitrine-left-focusable w-[44px] h-[44px] rounded-full flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Mois suivant"
              className="btn-defibeo-flat-icon defibeo-vitrine-left-focusable w-[44px] h-[44px] rounded-full flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Weekday Headers — Français (L M M J V S D), 16px */}
        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
          {FR_WEEKDAYS.map((dayLetter, i) => (
            <span
              key={`${dayLetter}-${i}`}
              className="text-[16px] font-medium text-[#6B7280] select-none py-1"
            >
              {dayLetter}
            </span>
          ))}
        </div>

        {/* Calendar Grid — Mardi à Vendredi uniquement, 44px touch targets */}
        <div className="mt-1.5 grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) => {
            if (cell.day === null) {
              return <span key={`empty-${idx}`} className="h-[44px]" />;
            }
            const isSelected = cell.day === selectedDay;
            return (
              <button
                key={`day-${cell.day}`}
                type="button"
                disabled={!cell.available}
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedDay(cell.day!);
                  setSelectedSlot(null);
                  setIsConfirmed(false);
                }}
                className={`h-[44px] w-full rounded-[10px] text-[16px] tabular-nums flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#5D60F0] transition-colors ${
                  isSelected
                    ? 'bg-[#111827] text-white font-semibold cursor-pointer'
                    : cell.available
                      ? 'bg-[#DCE8FF] text-[#1D4ED8] hover:bg-[#C6DBFF] active:bg-[#B5D0FF] font-medium cursor-pointer'
                      : 'text-[#9CA3AF] cursor-default'
                }`}
              >
                {cell.day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Morning 1h Slots (09:30, 10:30, 11:30) / Confirmation Zone */}
      <div className="px-5 sm:px-7 py-5 bg-white">
        {isConfirmed && selectedSlot ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 w-8 h-8 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                <Check className="w-4 h-4" strokeWidth={2.5} />
              </span>
              <div>
                <p className="text-[18px] font-semibold text-[#111827] leading-[1.3]">
                  {t.confirmedTitle} · {formattedDate}, {selectedSlot}
                </p>
                <p className="text-[16px] text-[#4B5563] mt-1 leading-[1.45]">
                  {guestCompany} · {guestPhone} · {guestEmail}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsConfirmed(false);
                setSelectedSlot(null);
              }}
              className="btn-defibeo-flat-light defibeo-vitrine-left-focusable"
            >
              {t.bookAnother}
            </button>
          </div>
        ) : selectedSlot ? (
          <form onSubmit={handleConfirmSubmit} className="space-y-3.5" noValidate>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[18px] font-medium text-[#111827]">
                {formattedDate} · {selectedSlot} (GMT+1 Paris)
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedSlot(null);
                  setFormError('');
                }}
                className="btn-defibeo-flat-light defibeo-vitrine-left-focusable"
              >
                {t.backButton}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Nom complet"
                aria-label="Nom complet"
                autoComplete="name"
                className="defibeo-booking-input w-full min-h-[48px] border border-[#D1D5DB] px-4 text-[16px] text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:border-[#2b50f5] focus:ring-2 focus:ring-[#2b50f5]/20"
              />
              <input
                type="text"
                required
                value={guestCompany}
                onChange={(e) => setGuestCompany(e.target.value)}
                placeholder="Nom de l’entreprise *"
                aria-label="Nom de l’entreprise"
                autoComplete="organization"
                className="defibeo-booking-input w-full min-h-[48px] border border-[#D1D5DB] px-4 text-[16px] text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:border-[#2b50f5] focus:ring-2 focus:ring-[#2b50f5]/20"
              />
              <input
                type="tel"
                inputMode="tel"
                required
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="Téléphone mobile *"
                aria-label="Téléphone mobile"
                autoComplete="tel"
                className="defibeo-booking-input w-full min-h-[48px] border border-[#D1D5DB] px-4 text-[16px] text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:border-[#2b50f5] focus:ring-2 focus:ring-[#2b50f5]/20"
              />
              <input
                type="email"
                required
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="Email professionnel *"
                aria-label="Email professionnel"
                autoComplete="email"
                className="defibeo-booking-input w-full min-h-[48px] border border-[#D1D5DB] px-4 text-[16px] text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:border-[#2b50f5] focus:ring-2 focus:ring-[#2b50f5]/20"
              />
            </div>

            {formError && (
              <p className="text-[16px] text-[#DC2626]" role="alert">
                {formError}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="defibeo-vitrine-btn-primary defibeo-vitrine-left-focusable disabled:opacity-60 disabled:cursor-wait"
            >
              <span>{isSubmitting ? 'Envoi en cours...' : t.confirmButton}</span>
            </button>
          </form>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[18px] font-medium text-[#111827]">
                {formattedDate}
              </span>
              <span className="text-[16px] text-[#6B7280] tabular-nums shrink-0">
                {MORNING_SLOTS.length} disponibles
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {MORNING_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className="btn-defibeo-flat-light defibeo-vitrine-left-focusable tabular-nums"
                >
                  {slot}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
