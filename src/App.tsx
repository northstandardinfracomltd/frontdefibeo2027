import React, { useEffect, useState } from 'react';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  type LanguageCode,
} from './i18n/translations';
import { BookingCard } from './components/BookingCard';
import { BrowserIllustration } from './components/BrowserIllustration';
import { ActionModals, type ActiveModal } from './components/ActionModals';
import { HeroTitle } from './components/HeroTitle';
import { FloatingCursors } from './components/FloatingCursors';

const CONSOLE_LOGIN_URL =
  'https://consoledefibeo.deroesch.com/y26m8v105DRSHdatacentersession123ABC';

const ASSETS = {
  logo: 'https://civilprom.s3.eu-north-1.amazonaws.com/logodefibeofull2027whiteunite.svg',
  div2Left: 'https://civilprom.s3.eu-north-1.amazonaws.com/defibeologicielgmaofsminfoegrandedefibrillateurs.jpeg',
};

export default function App() {
  const [lang, setLang] = useState<LanguageCode>('FR');
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [showHdsBanner, setShowHdsBanner] = useState(true);

  const t = TRANSLATIONS[lang];
  const currentLangOption =
    LANGUAGE_OPTIONS.find((item) => item.code === lang) ?? LANGUAGE_OPTIONS[0];

  const openBookingModal = () => {
    setActiveModal(null);
    setIsBookingOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingOpen(false);
  };

  useEffect(() => {
    if (!isBookingOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsBookingOpen(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isBookingOpen]);

  return (
    <div className="min-h-screen w-full bg-white text-[#111111]">
      {/* =================================================================
          DIV 1 / HERO : Full-width #3a0a2a background
      ================================================================= */}
      <section className="relative w-full bg-[#3a0a2a] text-white overflow-hidden">

        {/* Roaming collaborative cursors across the full-width hero (z-20: over title, under buttons) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        >
          <FloatingCursors />
        </div>

        <div className="relative w-full px-6 sm:px-10 lg:px-14 pt-6 pb-20 sm:pb-24 lg:pb-28 flex flex-col">
          {/* Full-width Header Row (z-30: above floating cursors) */}
          <header className="relative z-30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <a
              href="#"
              aria-label="Defibeo"
              className="shrink-0 inline-flex items-center"
            >
              <img
                src={ASSETS.logo}
                alt="Defibeo"
                referrerPolicy="no-referrer"
                className="w-[174px] sm:w-[208px] lg:w-[224px] h-auto block"
              />
            </a>

            <div className="defibeo-header-actions">
              {/* Bouton Français — structure exacte page de connexion */}
              <div className="defibeo-vitrine-btn-lang">
                <span className="material-symbols-outlined" aria-hidden="true">
                  translate
                </span>
                <span>{currentLangOption.label}</span>
                <select
                  aria-label="Sélectionner la langue"
                  value={lang}
                  onChange={(e) => setLang(e.target.value as LanguageCode)}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    opacity: 0,
                    cursor: 'pointer',
                    appearance: 'none',
                  }}
                >
                  {LANGUAGE_OPTIONS.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Bouton Accès au logiciel — style primaire exact page de connexion */}
              <a
                href={CONSOLE_LOGIN_URL}
                className="defibeo-vitrine-btn-primary defibeo-vitrine-left-focusable"
              >
                <span>{t.nav.login}</span>
              </a>
            </div>
          </header>

          {/* Full-width Big Title (z-10: below floating cursors) & Primary CTA (z-30: above floating cursors) */}
          <div className="w-full mt-16 sm:mt-20 lg:mt-24">
            <div className="relative z-10">
              <HeroTitle
                line1={t.hero.titleLine1}
                line2Prefix={t.hero.titleLine2Prefix}
                line2Cycling={t.hero.titleLine2Cycling}
                line2Suffix={t.hero.titleLine2Suffix}
                line3={t.hero.titleLine3}
              />
            </div>

            <div className="relative z-30 mt-10 sm:mt-12 flex justify-center sm:block">
              <button
                type="button"
                onClick={openBookingModal}
                className="defibeo-vitrine-btn-hero-cta defibeo-vitrine-left-focusable w-full sm:w-auto"
              >
                <span>{t.hero.cta}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          DIV 2 : Left image + Right bright yellow content block (#f0fe68)
      ================================================================= */}
      <section className="w-full grid grid-cols-1 md:grid-cols-[35.5%_64.5%] items-stretch">
        <div className="relative min-h-[260px] md:min-h-[360px] bg-[#1A3410] overflow-hidden">
          <img
            src={ASSETS.div2Left}
            alt={t.div2.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center block"
          />
        </div>

        <div className="bg-[#f0fe68] flex items-center">
          <div className="w-full max-w-[780px] px-8 sm:px-12 lg:pl-16 lg:pr-14 py-14 lg:py-16">
            <h2 className="font-spezial text-[30px] sm:text-[34px] leading-[1.16] tracking-[-0.01em] font-normal text-[#111111]">
              {t.div2.title}
            </h2>
            <p className="mt-4 text-[18px] leading-[1.52] text-[#18181B] max-w-[640px]">
              {t.div2.body}
            </p>
            <div className="mt-7">
              <button
                type="button"
                onClick={openBookingModal}
                className="defibeo-vitrine-btn-primary defibeo-vitrine-left-focusable"
              >
                <span>{t.div2.cta}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          DIV 3 : Left text & CTA + Right code/SVG Browser Illustration
      ================================================================= */}
      <section className="w-full bg-white overflow-hidden">
        <div className="w-full grid grid-cols-1 lg:grid-cols-[48%_52%] items-end">
          {/* Left Text Block */}
          <div className="w-full max-w-[540px] mx-auto lg:mr-0 lg:ml-auto px-6 sm:px-10 lg:pl-10 lg:pr-12 py-16 lg:py-24 self-center">
            <h2 className="font-spezial text-[30px] sm:text-[34px] leading-[1.16] tracking-[-0.01em] font-normal text-[#111111]">
              {t.div3.title}
            </h2>
            <p className="mt-4 text-[18px] leading-[1.52] text-[#18181B] max-w-[460px]">
              {t.div3.body}
            </p>
            <div className="mt-7">
              <button
                type="button"
                onClick={openBookingModal}
                className="defibeo-vitrine-btn-primary defibeo-vitrine-left-focusable"
              >
                <span>{t.div3.cta}</span>
              </button>
            </div>
          </div>

          {/* Right Browser Illustration flush to right & bottom edge */}
          <div className="pl-6 sm:pl-10 lg:pl-4 pt-2 lg:pt-16 -mr-[1px] flex items-end">
            <BrowserIllustration />
          </div>
        </div>
      </section>

      {/* =================================================================
          FOOTER : Full-width line divider + White background copyright & legal links (18px)
      ================================================================= */}
      <footer className="w-full bg-white border-t border-[#E5E7EB] py-10">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-[18px] leading-[1.45]">
          <p className="text-[15px] text-[#000000]">
            © 2026 Defibeo. Une solution éditée par Deroesch. Tous droits réservés. Glasgow, G2 7JS, United Kingdom.
          </p>
          <div className="flex flex-wrap items-center gap-7 shrink-0">
            <a
              href="https://defibeo.com/termsofuse"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[18px] text-[#2b50f5] hover:text-[#2244de] no-underline transition-colors cursor-pointer"
            >
              {t.footer.terms}
            </a>
            <a
              href="https://defibeo.com/privacypolicy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[18px] text-[#2b50f5] hover:text-[#2244de] no-underline transition-colors cursor-pointer"
            >
              {t.footer.privacy}
            </a>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <ActionModals
        modal={activeModal}
        onClose={() => setActiveModal(null)}
        onJumpToBooking={openBookingModal}
        t={t.modals}
      />

      {/* Popup Overlay : Réservez Un Appel (plein écran avec scroll interne sur mobile vertical) */}
      {isBookingOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${t.booking.reserveLine1} ${t.booking.reserveLine2}`}
          onClick={closeBookingModal}
          className="fixed inset-0 z-50 h-[100dvh] bg-white sm:bg-[#020A1E]/75 sm:backdrop-blur-sm overflow-y-auto overscroll-contain p-0 sm:p-6 sm:flex sm:items-center sm:justify-center"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[540px] sm:my-auto"
          >
            <BookingCard t={t.booking} onClose={closeBookingModal} />
          </div>
        </div>
      )}
      {/* Sticky Bottom Banner : Certification HDS v2.0 */}
      {showHdsBanner && (
        <aside
          aria-label="Certification HDS v2.0"
          className="fixed inset-x-0 bottom-0 z-40 bg-white border-t border-[#E5E7EB] shadow-[0_-8px_28px_rgba(15,23,42,0.08)]"
        >
          <div className="w-full px-4 sm:px-8 lg:px-12 py-2.5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-6">
            <p className="text-[11.5px] sm:text-[15px] leading-[1.38] sm:leading-[1.48] text-[#000000]">
              <span className="font-spezial font-normal text-[#000000]">
                Le saviez-vous?
              </span>{' '}
              Depuis 2026, le logiciel Defibeo via Google Cloud est bénéficiaire de la certification HDS v2.0 (Hébergeur de Données de Santé) selon la base normative ISO/IEC 27001 complétée par des exigences RGPD, de souveraineté dans l&apos;espace économique européen (EEE), de traçabilité et de réversibilité.
            </p>
            <button
              type="button"
              onClick={() => setShowHdsBanner(false)}
              className="defibeo-vitrine-btn-primary defibeo-vitrine-left-focusable shrink-0 self-end sm:self-center !h-[36px] sm:!h-[45px] !text-[14px] sm:!text-[18px] !px-4 sm:!px-[18px]"
            >
              <span>Fermer</span>
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
