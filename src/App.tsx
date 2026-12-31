import React, { useEffect, useRef, useState } from 'react';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  type LanguageCode,
} from './i18n/translations';
import { BookingCard } from './components/BookingCard';
import { BrowserIllustration } from './components/BrowserIllustration';
import { ActionModals, type ActiveModal } from './components/ActionModals';
import { HeroTitle } from './components/HeroTitle';

const CONSOLE_LOGIN_URL =
  'https://consoledefibeo.deroesch.com/y26m8v105DRSHdatacentersession123ABC';

const ASSETS = {
  logo: 'https://civilprom.s3.eu-north-1.amazonaws.com/logodefibeofull2027whiteunite.svg',
  div2Left: 'https://civilprom.s3.eu-north-1.amazonaws.com/defibeologicielgmaofsminfoegrandedefibrillateurs.jpeg',
};

const LANG_TO_SLUG: Record<LanguageCode, string> = {
  FR: 'fr',
  ENG: 'en',
  DE: 'de',
  NL: 'nl',
  ES: 'es',
  PT: 'pt',
};

const SLUG_TO_LANG: Record<string, LanguageCode> = {
  fr: 'FR',
  en: 'ENG',
  eng: 'ENG',
  de: 'DE',
  nl: 'NL',
  es: 'ES',
  pt: 'PT',
};

function getLanguageFromHash(): LanguageCode {
  if (typeof window === 'undefined') return 'FR';
  const rawSlug = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return SLUG_TO_LANG[rawSlug] ?? 'FR';
}

const LEGACY_LANG_PATHS: Record<string, LanguageCode> = {
  '/fr': 'FR',
  '/en': 'ENG',
  '/eng': 'ENG',
  '/de': 'DE',
  '/nl': 'NL',
  '/es': 'ES',
  '/pt': 'PT',
  '/ch': 'FR',
  '/be': 'FR',
  '/uk': 'ENG',
};

const LEGACY_PRIVACY_PATHS = new Set([
  '/documents/privacypolicy',
  '/documents/dataprotection',
  '/privacypolicy',
]);

const LEGACY_TERMS_PATHS = new Set([
  '/documents/termsuse',
  '/termsofuse',
]);

function getNormalizedPath(): string {
  if (typeof window === 'undefined') return '/';
  const cleaned = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  if (!cleaned || cleaned === '/index.html') return '/';
  if (LEGACY_PRIVACY_PATHS.has(cleaned)) return '/privacy';
  if (LEGACY_TERMS_PATHS.has(cleaned)) return '/terms';
  return cleaned;
}

function getInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'FR';
  const rawPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  if (LEGACY_LANG_PATHS[rawPath]) {
    return LEGACY_LANG_PATHS[rawPath];
  }
  return getLanguageFromHash();
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => getNormalizedPath());
  const [lang, setLang] = useState<LanguageCode>(() => getInitialLanguage());
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [showHdsBanner, setShowHdsBanner] = useState(true);
  const [showMobileHdsBanner, setShowMobileHdsBanner] = useState(false);
  const copilotSectionRef = useRef<HTMLElement | null>(null);

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLang(nextLang);
    if (typeof window !== 'undefined') {
      const slug = LANG_TO_SLUG[nextLang];
      window.history.replaceState(null, '', `/#${slug}`);
    }
  };

  useEffect(() => {
    const rawPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    if (rawPath === '/index.html') {
      window.history.replaceState(null, '', `/${window.location.hash || ''}`);
    } else if (LEGACY_LANG_PATHS[rawPath]) {
      const slug = LANG_TO_SLUG[LEGACY_LANG_PATHS[rawPath]];
      window.history.replaceState(null, '', `/#${slug}`);
      setPathname('/');
    } else if (rawPath === '/documents' || rawPath === '/publicfiles') {
      window.history.replaceState(null, '', '/');
      setPathname('/');
    } else if (LEGACY_PRIVACY_PATHS.has(rawPath)) {
      window.history.replaceState(null, '', '/privacy');
      setPathname('/privacy');
    } else if (LEGACY_TERMS_PATHS.has(rawPath)) {
      window.history.replaceState(null, '', '/terms');
      setPathname('/terms');
    }

    const syncFromLocation = () => {
      setPathname(getNormalizedPath());
      const rawSlug = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
      if (rawSlug && SLUG_TO_LANG[rawSlug]) {
        setLang(SLUG_TO_LANG[rawSlug]);
      }
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = LANG_TO_SLUG[lang];
  }, [lang]);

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

  useEffect(() => {
    if (showMobileHdsBanner) return;

    const updateMobileBannerVisibility = () => {
      const section = copilotSectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const reachedBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 24;
      const passedCopilot =
        rect.bottom <= window.innerHeight * 0.25 || (reachedBottom && rect.top < 0);
      if (passedCopilot) {
        setShowMobileHdsBanner(true);
      }
    };

    updateMobileBannerVisibility();
    window.addEventListener('scroll', updateMobileBannerVisibility, { passive: true });
    window.addEventListener('resize', updateMobileBannerVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateMobileBannerVisibility);
      window.removeEventListener('resize', updateMobileBannerVisibility);
    };
  }, [showMobileHdsBanner]);

  if (pathname === '/terms' || pathname === '/privacy') {
    return (
      <div
        className="min-h-screen w-full bg-white text-[#000000] p-2 text-[15px] leading-normal"
        style={{ fontFamily: 'Times, "Times New Roman", serif' }}
      >
        Loading Error, please try later.
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-white text-[#111111]">
      {/* =================================================================
          DIV 1 / HERO : Full-width solid rgb(55, 91, 255) background
      ================================================================= */}
      <section className="relative w-full bg-[rgb(55,91,255)] text-white overflow-hidden">
        <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14 pt-6 pb-20 sm:pb-24 lg:pb-28 flex flex-col">
          {/* Full-width Header Row (z-30: above floating cursors) */}
          <header className="relative z-30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <a
              href={`/#${LANG_TO_SLUG[lang]}`}
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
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
                  onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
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

              {/* Bouton Accès au logiciel — fond jaune #f0fe68 et texte noir #000000 */}
              <a
                href={CONSOLE_LOGIN_URL}
                className="defibeo-vitrine-btn-hero-cta defibeo-vitrine-left-focusable"
              >
                <span>{t.nav.login}</span>
              </a>
            </div>
          </header>

          {/* Full-width Big Title (z-10: below floating cursors) & Primary CTA (z-30: above floating cursors) */}
          <div className="w-full mt-16 sm:mt-20 lg:mt-24">
            <div className="relative z-10">
              <HeroTitle title={t.hero.title} />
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
      <section
        ref={copilotSectionRef}
        className="w-full grid grid-cols-1 md:grid-cols-[35.5%_64.5%] items-stretch"
      >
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
            © 2027 Defibeo. Une solution éditée par Deroesch. Tous droits réservés. London WC2H 9JQ, United Kingdom.
          </p>
          <div className="flex flex-wrap items-center gap-7 shrink-0">
            <a
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[15px] sm:text-[18px] text-[#2b50f5] hover:text-[#2244de] no-underline transition-colors cursor-pointer"
            >
              {t.footer.terms}
            </a>
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[15px] sm:text-[18px] text-[#2b50f5] hover:text-[#2244de] no-underline transition-colors cursor-pointer"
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
          className={`fixed inset-x-0 bottom-0 z-40 bg-white shadow-[0_-8px_28px_rgba(15,23,42,0.08)] transition-all duration-300 ease-out sm:translate-y-0 sm:opacity-100 sm:pointer-events-auto ${
            showMobileHdsBanner
              ? 'translate-y-0 opacity-100 pointer-events-auto'
              : 'translate-y-full opacity-0 pointer-events-none'
          }`}
        >
          <div className="w-full px-4 sm:px-8 lg:px-12 py-3 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
            <p className="text-[13.5px] sm:text-[15px] leading-[1.42] sm:leading-[1.48] text-[#000000]">
              Depuis 2026, le logiciel Defibeo via Google Cloud est bénéficiaire de la certification HDS v2.0 (Hébergeur de Données de Santé) selon la base normative ISO/IEC 27001 complétée par des exigences RGPD, de souveraineté dans l&apos;espace économique européen (EEE), de traçabilité et de réversibilité. Autres certifications connexes du logiciel Defibeo: WCAG 2.2 (depuis 2019), GDPR (depuis 2022), Data Privacy Framework (depuis 2022), Cyber Essentials &amp; Cyber Essentials Plus (depuis 2023), conforme ISO 27001 via UKAS et SOC 2 (depuis 2024), UK GDPR et ISO 27701, et Digital Trust Label (score 33/35 Q1 2026 par SGS).
            </p>
            <button
              type="button"
              onClick={() => setShowHdsBanner(false)}
              className="defibeo-vitrine-btn-primary defibeo-vitrine-left-focusable shrink-0 w-full sm:w-auto sm:self-center"
            >
              <span>Masquer</span>
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
