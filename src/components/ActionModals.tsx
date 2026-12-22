import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { TranslationContent } from '../i18n/translations';

export type ActiveModal = 'login' | 'contact' | 'trial' | 'terms' | 'privacy' | null;

interface ActionModalsProps {
  modal: ActiveModal;
  onClose: () => void;
  onJumpToBooking: () => void;
  t: TranslationContent['modals'];
}

export const ActionModals: React.FC<ActionModalsProps> = ({
  modal,
  onClose,
  onJumpToBooking,
  t,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!modal) return null;

  const resetAndClose = () => {
    setSubmitted(false);
    setEmail('');
    setPassword('');
    setCompany('');
    setMessage('');
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4"
      onClick={resetAndClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[420px] rounded-[16px] bg-white border border-[#E5E7EB] shadow-[0_24px_60px_rgba(15,23,42,0.18)] p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={resetAndClose}
          aria-label={t.close}
          className="absolute right-4 top-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {modal === 'terms' || modal === 'privacy' ? (
          <div>
            <h3 className="text-[20px] font-medium text-[#111111] pr-8">
              {modal === 'terms' ? t.termsTitle : t.privacyTitle}
            </h3>
            <div className="mt-4 space-y-3 text-[13.5px] leading-[1.6] text-[#4B5563]">
              {modal === 'terms' ? (
                <>
                  <p>
                    Defibeo fournit une plateforme logicielle dédiée à la traçabilité,
                    l’infogérance et la maintenance préventive des parcs de défibrillateurs.
                  </p>
                  <p>
                    L’accès aux environnements métiers est régi par un contrat de service
                    professionnel garantissant la disponibilité, la redondance des données
                    et la conformité réglementaire.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Les données collectées via les formulaires de contact et de réservation
                    d’appel sont utilisées exclusivement pour organiser votre démonstration
                    Defibeo.
                  </p>
                  <p>
                    Aucune donnée n’est cédée à des tiers. Vous disposez d’un droit d’accès,
                    de rectification et de suppression conformément au RGPD.
                  </p>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-6 defibeo-vitrine-btn-primary defibeo-vitrine-left-focusable"
            >
              <span>{t.close}</span>
            </button>
          </div>
        ) : submitted ? (
          <div className="py-4 text-center">
            <div className="mx-auto w-11 h-11 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
              <Check className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <p className="mt-4 text-[15px] font-medium text-[#111111]">
              {modal === 'login'
                ? t.loginSuccess
                : modal === 'trial'
                  ? t.trialSuccess
                  : t.contactSuccess}
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-6 defibeo-vitrine-btn-primary defibeo-vitrine-left-focusable"
            >
              <span>{t.close}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pr-8">
              <h3 className="text-[20px] font-medium text-[#111111] tracking-[-0.015em]">
                {modal === 'login'
                  ? t.loginTitle
                  : modal === 'trial'
                    ? t.trialTitle
                    : t.contactTitle}
              </h3>
              <p className="mt-1 text-[13px] text-[#6B7280]">
                {modal === 'login'
                  ? t.loginSubtitle
                  : modal === 'trial'
                    ? t.trialSubtitle
                    : t.contactSubtitle}
              </p>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#374151] mb-1">
                {t.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@entreprise.fr"
                className="w-full rounded-[9px] border border-[#D1D5DB] px-3 py-2 text-[13.5px] text-[#111111] focus:outline-none focus:border-[#5D60F0]"
              />
            </div>

            {modal === 'login' ? (
              <div>
                <label className="block text-[12px] font-medium text-[#374151] mb-1">
                  {t.passwordLabel}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-[9px] border border-[#D1D5DB] px-3 py-2 text-[13.5px] text-[#111111] focus:outline-none focus:border-[#5D60F0]"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-[12px] font-medium text-[#374151] mb-1">
                    {t.companyLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Defibeo / Organisation"
                    className="w-full rounded-[9px] border border-[#D1D5DB] px-3 py-2 text-[13.5px] text-[#111111] focus:outline-none focus:border-[#5D60F0]"
                  />
                </div>
                {modal === 'contact' && (
                  <div>
                    <label className="block text-[12px] font-medium text-[#374151] mb-1">
                      {t.messageLabel}
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-[9px] border border-[#D1D5DB] px-3 py-2 text-[13.5px] text-[#111111] focus:outline-none focus:border-[#5D60F0] resize-none"
                    />
                  </div>
                )}
              </>
            )}

            <button
              type="submit"
              className="defibeo-vitrine-btn-primary defibeo-vitrine-left-focusable"
            >
              <span>
                {modal === 'login'
                  ? t.loginSubmit
                  : modal === 'trial'
                    ? t.trialSubmit
                    : t.contactSubmit}
              </span>
            </button>

            {modal !== 'login' && (
              <button
                type="button"
                onClick={() => {
                  resetAndClose();
                  onJumpToBooking();
                }}
                className="w-full text-center text-[12.5px] text-[#4F46E5] hover:underline pt-1 cursor-pointer"
              >
                {t.orBookCall}
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
