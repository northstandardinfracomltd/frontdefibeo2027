export type LanguageCode = 'FR' | 'ENG' | 'DE' | 'NL' | 'ES' | 'PT';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  shortLabel: string;
  locale: string;
  defaultTimezone: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'FR', label: 'Français', shortLabel: 'FR', locale: 'fr-FR', defaultTimezone: 'Singapore' },
  { code: 'ENG', label: 'English', shortLabel: 'ENG', locale: 'en-GB', defaultTimezone: 'Singapore' },
  { code: 'DE', label: 'Deutsch', shortLabel: 'DE', locale: 'de-DE', defaultTimezone: 'Europe/Berlin' },
  { code: 'NL', label: 'Nederlands', shortLabel: 'NL', locale: 'nl-NL', defaultTimezone: 'Europe/Amsterdam' },
  { code: 'ES', label: 'Español', shortLabel: 'ES', locale: 'es-ES', defaultTimezone: 'Europe/Madrid' },
  { code: 'PT', label: 'Português', shortLabel: 'PT', locale: 'pt-PT', defaultTimezone: 'Europe/Lisbon' },
];

export interface TranslationContent {
  nav: {
    login: string;
  };
  hero: {
    titleLine1: string;
    titleLine2Prefix: string;
    titleLine2Cycling: string[];
    titleLine2Suffix: string;
    titleLine3: string;
    cta: string;
  };
  booking: {
    topLine1: string;
    topLine2: string;
    reserveLine1: string;
    reserveLine2: string;
    description: string;
    duration: string;
    platform: string;
    openSuffix: string;
    weekdays: string[];
    months: string[];
    fullWeekdays: string[];
    confirmHeading: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    confirmButton: string;
    backButton: string;
    confirmedTitle: string;
    confirmedSubtitle: string;
    bookAnother: string;
  };
  div2: {
    title: string;
    body: string;
    cta: string;
  };
  div3: {
    title: string;
    body: string;
    cta: string;
  };
  div4: {
    title: string;
    body: string;
    cta: string;
    cards: [
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
    ];
    featuresPrefix: string;
    featuresCount: string;
    featuresSuffix: string;
    featuresLine2: string;
  };
  div5: {
    headerCta: string;
    stat1Number: string;
    stat1Title: string;
    stat1Body: string;
    stat1Cta: string;
    stat2Number: string;
    stat2Title: string;
    stat2Body: string;
    stat2Cta: string;
  };
  contactMenu: {
    email: string;
    whatsapp: string;
  };
  footer: {
    copyright: string;
    terms: string;
    privacy: string;
  };
  modals: {
    loginTitle: string;
    loginSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    loginSubmit: string;
    loginSuccess: string;
    contactTitle: string;
    contactSubtitle: string;
    companyLabel: string;
    messageLabel: string;
    contactSubmit: string;
    contactSuccess: string;
    orBookCall: string;
    trialTitle: string;
    trialSubtitle: string;
    trialSubmit: string;
    trialSuccess: string;
    close: string;
    termsTitle: string;
    privacyTitle: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationContent> = {
  FR: {
    nav: {
      login: 'Accès au logiciel',
    },
    hero: {
      titleLine1: 'Logiciel métier leader',
      titleLine2Prefix: 'pour ',
      titleLine2Cycling: ['la traçabilité', 'la maintenance', "l'infogérance"],
      titleLine2Suffix: ' des',
      titleLine3: 'défibrillateurs.',
      cta: 'Réservez une présentation',
    },
    booking: {
      topLine1: 'Créons votre environnement.',
      topLine2: 'Et débutez sous 24h.',
      reserveLine1: 'Réservez',
      reserveLine2: 'Un Appel',
      description: 'Une présentation personnalisée du logiciel en écran partagé.',
      duration: '30 min',
      platform: 'Google Meet',
      openSuffix: 'open',
      weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
      months: [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
      ],
      fullWeekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      confirmHeading: 'Confirmez votre créneau',
      namePlaceholder: 'Nom complet',
      emailPlaceholder: 'Email professionnel',
      confirmButton: 'Confirmer',
      backButton: 'Retour',
      confirmedTitle: 'Appel réservé',
      confirmedSubtitle: 'Une invitation Google Meet a été préparée pour votre créneau.',
      bookAnother: 'Modifier le créneau',
    },
    div2: {
      title: 'Votre copilot au quotidien.',
      body: 'Au bureau comme sur le terrain, des fonctionnalités adaptées à chaque tâche, parcours et processus qui illustrent vos données désormais limpides et synchrones.',
      cta: 'Être rappelé',
    },
    div3: {
      title: 'Robuste et rapide.',
      body: 'Aucun téléchargement requis. Accédez directement depuis votre navigateur habituel. Une expérience agréable, compréhensible et fluide.',
      cta: 'Créez votre compte',
    },
    div4: {
      title: 'Facile et intuitif',
      body: 'Prenons un moment ensemble pour une présentation détaillée du logiciel et de ses capacités à personnaliser.',
      cta: 'Planifier une présentation',
      cards: [
        {
          title: 'Traçabilité',
          body: 'Prenons un moment ensemble pour une détaillée du logiciel et de orange.',
        },
        {
          title: 'Infogérance',
          body: 'Prenons un moment ensemble pour une détaillée du logiciel et de orange.',
        },
        {
          title: 'Maintenance',
          body: 'Prenons un moment ensemble pour une détaillée du logiciel et de orange.',
        },
      ],
      featuresPrefix: 'Et plus de ',
      featuresCount: '300',
      featuresSuffix: ' fonctionnalités',
      featuresLine2: 'incluses dans tous les forfaits',
    },
    div5: {
      headerCta: 'Ouvrir un compte',
      stat1Number: '+15M',
      stat1Title: 'Données limpides',
      stat1Body: 'Prenons un moment ensemble pour une présentation détaillée du logiciel et de ses capacités à personnaliser.',
      stat1Cta: 'Connexion',
      stat2Number: '+130k',
      stat2Title: 'Leader dans 3 pays',
      stat2Body: 'Prenons un moment ensemble pour une présentation détaillée du logiciel et de ses capacités à personnaliser.',
      stat2Cta: 'Assistance',
    },
    contactMenu: {
      email: 'Email',
      whatsapp: 'WhatsApp',
    },
    footer: {
      copyright: '© Defibeo 2027',
      terms: 'Terms of use',
      privacy: 'Privacy Policy',
    },
    modals: {
      loginTitle: 'Connexion à Defibeo',
      loginSubtitle: 'Accédez à votre espace de gestion et de traçabilité.',
      emailLabel: 'Email professionnel',
      passwordLabel: 'Mot de passe',
      loginSubmit: 'Se connecter',
      loginSuccess: 'Lien de connexion sécurisé envoyé à votre adresse.',
      contactTitle: 'Parlons de votre parc',
      contactSubtitle: 'Notre équipe vous répond sous 24h ouvrées.',
      companyLabel: 'Organisation / Société',
      messageLabel: 'Votre besoin',
      contactSubmit: 'Envoyer la demande',
      contactSuccess: 'Merci, votre demande a bien été enregistrée.',
      orBookCall: 'Ou réserver directement un appel',
      trialTitle: 'Essayez Defibeo',
      trialSubtitle: 'Créons votre environnement de démonstration sous 24h.',
      trialSubmit: 'Demander mon accès',
      trialSuccess: 'Votre demande d’essai est confirmée. Nous vous contactons très vite.',
      close: 'Fermer',
      termsTitle: 'Conditions d’utilisation',
      privacyTitle: 'Politique de confidentialité',
    },
  },
  ENG: {
    nav: {
      login: 'Software access',
    },
    hero: {
      titleLine1: 'Leading specialized software',
      titleLine2Prefix: 'for ',
      titleLine2Cycling: ['traceability', 'maintenance', 'managed care'],
      titleLine2Suffix: ' of',
      titleLine3: 'defibrillators',
      cta: 'Book a presentation',
    },
    booking: {
      topLine1: 'Let’s set up your workspace.',
      topLine2: 'And launch within 24h.',
      reserveLine1: 'Book',
      reserveLine2: 'A Call',
      description: 'A tailored walkthrough of the platform over screen share.',
      duration: '30 min',
      platform: 'Google Meet',
      openSuffix: 'open',
      weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
      months: [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
      ],
      fullWeekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      confirmHeading: 'Confirm your slot',
      namePlaceholder: 'Full name',
      emailPlaceholder: 'Work email',
      confirmButton: 'Confirm',
      backButton: 'Back',
      confirmedTitle: 'Call booked',
      confirmedSubtitle: 'A Google Meet invitation is ready for your selected slot.',
      bookAnother: 'Change time slot',
    },
    div2: {
      title: 'Software yes, and so much more.',
      body: 'In the field together for a detailed presentation of the software and its customization capabilities.',
      cta: 'Request a callback',
    },
    div3: {
      title: 'Robust and redundant',
      body: 'Let’s take a moment together for a detailed walkthrough of the software and its customization options.',
      cta: 'Create your account',
    },
    div4: {
      title: 'Simple and intuitive',
      body: 'Let’s take a moment together for a detailed walkthrough of the software and its customization options.',
      cta: 'Schedule a demo',
      cards: [
        {
          title: 'Traceability',
          body: 'Complete lifecycle tracking for every device and consumable in real time.',
        },
        {
          title: 'Managed services',
          body: 'Centralized fleet supervision and automated compliance notifications.',
        },
        {
          title: 'Maintenance',
          body: 'Scheduled inspections, field reports, and preventive replacement alerts.',
        },
      ],
      featuresPrefix: 'And over ',
      featuresCount: '300',
      featuresSuffix: ' features',
      featuresLine2: 'included across every plan',
    },
    div5: {
      headerCta: 'Open an account',
      stat1Number: '+15M',
      stat1Title: 'Crystal-clear data',
      stat1Body: 'Let’s take a moment together for a detailed walkthrough of the software and its customization options.',
      stat1Cta: 'Sign in',
      stat2Number: '+130k',
      stat2Title: 'Leader in 3 countries',
      stat2Body: 'Let’s take a moment together for a detailed walkthrough of the software and its customization options.',
      stat2Cta: 'Support',
    },
    contactMenu: {
      email: 'Email',
      whatsapp: 'WhatsApp',
    },
    footer: {
      copyright: '© Defibeo 2027',
      terms: 'Terms of use',
      privacy: 'Privacy Policy',
    },
    modals: {
      loginTitle: 'Sign in to Defibeo',
      loginSubtitle: 'Access your defibrillator fleet management workspace.',
      emailLabel: 'Work email',
      passwordLabel: 'Password',
      loginSubmit: 'Sign in',
      loginSuccess: 'A secure sign-in link has been sent to your email.',
      contactTitle: 'Talk to our team',
      contactSubtitle: 'We reply within one business day.',
      companyLabel: 'Organization',
      messageLabel: 'How can we help?',
      contactSubmit: 'Send request',
      contactSuccess: 'Thank you, your request has been received.',
      orBookCall: 'Or book a call directly',
      trialTitle: 'Try Defibeo',
      trialSubtitle: 'Let’s spin up your demo environment within 24 hours.',
      trialSubmit: 'Request access',
      trialSuccess: 'Your trial request is confirmed. We will reach out shortly.',
      close: 'Close',
      termsTitle: 'Terms of use',
      privacyTitle: 'Privacy Policy',
    },
  },
  DE: {
    nav: {
      login: 'Software-Zugang',
    },
    hero: {
      titleLine1: 'Führende Fachsoftware',
      titleLine2Prefix: 'für ',
      titleLine2Cycling: ['Rückverfolgbarkeit', 'Wartung', 'Betriebsführung'],
      titleLine2Suffix: '',
      titleLine3: 'von Defibrillatoren',
      cta: 'Präsentation buchen',
    },
    booking: {
      topLine1: 'Wir richten Ihre Umgebung ein.',
      topLine2: 'Startbereit in 24 Stunden.',
      reserveLine1: 'Termin',
      reserveLine2: 'Buchen',
      description: 'Eine persönliche Software-Vorstellung per Bildschirmfreigabe.',
      duration: '30 Min',
      platform: 'Google Meet',
      openSuffix: 'frei',
      weekdays: ['M', 'D', 'M', 'D', 'F', 'S', 'S'],
      months: [
        'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
        'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
      ],
      fullWeekdays: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
      confirmHeading: 'Termin bestätigen',
      namePlaceholder: 'Vollständiger Name',
      emailPlaceholder: 'Geschäftliche E-Mail',
      confirmButton: 'Bestätigen',
      backButton: 'Zurück',
      confirmedTitle: 'Termin reserviert',
      confirmedSubtitle: 'Eine Google Meet-Einladung wurde für Ihren Termin vorbereitet.',
      bookAnother: 'Termin ändern',
    },
    div2: {
      title: 'Eine Software ja, aber nicht nur.',
      body: 'Gemeinsam vor Ort für eine detaillierte Präsentation der Software und ihrer Anpassungsmöglichkeiten.',
      cta: 'Rückruf anfordern',
    },
    div3: {
      title: 'Robust und redundant',
      body: 'Nehmen wir uns gemeinsam Zeit für eine detaillierte Vorstellung der Software und ihrer Anpassungsmöglichkeiten.',
      cta: 'Konto erstellen',
    },
    div4: {
      title: 'Einfach und intuitiv',
      body: 'Nehmen wir uns gemeinsam Zeit für eine detaillierte Vorstellung der Software und ihrer Anpassungsmöglichkeiten.',
      cta: 'Präsentation planen',
      cards: [
        {
          title: 'Rückverfolgbarkeit',
          body: 'Lückenlose Nachverfolgung aller Geräte und Verbrauchsmaterialien in Echtzeit.',
        },
        {
          title: 'Betriebsführung',
          body: 'Zentrale Flottenüberwachung und automatisierte Compliance-Benachrichtigungen.',
        },
        {
          title: 'Wartung',
          body: 'Geplante Prüfungen, Einsatzberichte und vorausschauende Austauschwarnungen.',
        },
      ],
      featuresPrefix: 'Und mehr als ',
      featuresCount: '300',
      featuresSuffix: ' Funktionen',
      featuresLine2: 'in allen Tarifen enthalten',
    },
    div5: {
      headerCta: 'Konto eröffnen',
      stat1Number: '+15M',
      stat1Title: 'Glasklare Daten',
      stat1Body: 'Nehmen wir uns gemeinsam Zeit für eine detaillierte Vorstellung der Software und ihrer Anpassungsmöglichkeiten.',
      stat1Cta: 'Anmelden',
      stat2Number: '+130k',
      stat2Title: 'Marktführer in 3 Ländern',
      stat2Body: 'Nehmen wir uns gemeinsam Zeit für eine detaillierte Vorstellung der Software und ihrer Anpassungsmöglichkeiten.',
      stat2Cta: 'Support',
    },
    contactMenu: {
      email: 'Email',
      whatsapp: 'WhatsApp',
    },
    footer: {
      copyright: '© Defibeo 2027',
      terms: 'Terms of use',
      privacy: 'Privacy Policy',
    },
    modals: {
      loginTitle: 'Bei Defibeo anmelden',
      loginSubtitle: 'Greifen Sie auf Ihren Verwaltungsbereich zu.',
      emailLabel: 'Geschäftliche E-Mail',
      passwordLabel: 'Passwort',
      loginSubmit: 'Anmelden',
      loginSuccess: 'Ein sicherer Anmeldelink wurde an Ihre E-Mail gesendet.',
      contactTitle: 'Kontakt aufnehmen',
      contactSubtitle: 'Unser Team antwortet innerhalb von 24 Stunden.',
      companyLabel: 'Unternehmen',
      messageLabel: 'Ihr Anliegen',
      contactSubmit: 'Anfrage senden',
      contactSuccess: 'Vielen Dank, Ihre Anfrage wurde übermittelt.',
      orBookCall: 'Oder direkt einen Anruf buchen',
      trialTitle: 'Defibeo testen',
      trialSubtitle: 'Wir erstellen Ihre Demo-Umgebung in 24 Stunden.',
      trialSubmit: 'Zugang anfordern',
      trialSuccess: 'Ihre Testanfrage wurde bestätigt.',
      close: 'Schließen',
      termsTitle: 'Nutzungsbedingungen',
      privacyTitle: 'Datenschutzrichtlinie',
    },
  },
  NL: {
    nav: {
      login: 'Toegang tot software',
    },
    hero: {
      titleLine1: 'Toonaangevende software',
      titleLine2Prefix: 'voor ',
      titleLine2Cycling: ['traceerbaarheid', 'onderhoud', 'beheer'],
      titleLine2Suffix: ' van',
      titleLine3: 'defibrillatoren',
      cta: 'Plan een presentatie',
    },
    booking: {
      topLine1: 'Wij bouwen uw omgeving.',
      topLine2: 'Start binnen 24 uur.',
      reserveLine1: 'Plan',
      reserveLine2: 'Een Gesprek',
      description: 'Een persoonlijke presentatie van de software via schermdeling.',
      duration: '30 min',
      platform: 'Google Meet',
      openSuffix: 'vrij',
      weekdays: ['M', 'D', 'W', 'D', 'V', 'Z', 'Z'],
      months: [
        'Januari', 'Februari', 'Maart', 'April', 'Mei', 'Juni',
        'Juli', 'Augustus', 'September', 'Oktober', 'November', 'December',
      ],
      fullWeekdays: ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'],
      confirmHeading: 'Bevestig uw tijdslot',
      namePlaceholder: 'Volledige naam',
      emailPlaceholder: 'Zakelijk e-mailadres',
      confirmButton: 'Bevestigen',
      backButton: 'Terug',
      confirmedTitle: 'Gesprek geboekt',
      confirmedSubtitle: 'Een Google Meet-uitnodiging staat klaar voor uw gekozen tijdstip.',
      bookAnother: 'Tijdslot wijzigen',
    },
    div2: {
      title: 'Software zeker, maar niet alleen dat.',
      body: 'Samen in het veld voor een uitgebreide presentatie van de software en de aanpassingsmogelijkheden.',
      cta: 'Teruggebeld worden',
    },
    div3: {
      title: 'Robuust en redundant',
      body: 'Laten we samen een moment nemen voor een uitgebreide presentatie van de software en maatwerkopties.',
      cta: 'Maak uw account aan',
    },
    div4: {
      title: 'Eenvoudig en intuïtief',
      body: 'Laten we samen een moment nemen voor een uitgebreide presentatie van de software en maatwerkopties.',
      cta: 'Plan een presentatie',
      cards: [
        {
          title: 'Traceerbaarheid',
          body: 'Volledige realtime opvolging van elk apparaat en alle verbruiksartikelen.',
        },
        {
          title: 'Beheer',
          body: 'Gecentraliseerd vlootbeheer en geautomatiseerde nalevingsmeldingen.',
        },
        {
          title: 'Onderhoud',
          body: 'Geplande inspecties, veldrapporten en preventieve vervangingsmeldingen.',
        },
      ],
      featuresPrefix: 'En meer dan ',
      featuresCount: '300',
      featuresSuffix: ' functies',
      featuresLine2: 'inbegrepen in alle pakketten',
    },
    div5: {
      headerCta: 'Open een account',
      stat1Number: '+15M',
      stat1Title: 'Heldere gegevens',
      stat1Body: 'Laten we samen een moment nemen voor een uitgebreide presentatie van de software en maatwerkopties.',
      stat1Cta: 'Inloggen',
      stat2Number: '+130k',
      stat2Title: 'Leider in 3 landen',
      stat2Body: 'Laten we samen een moment nemen voor een uitgebreide presentatie van de software en maatwerkopties.',
      stat2Cta: 'Ondersteuning',
    },
    contactMenu: {
      email: 'Email',
      whatsapp: 'WhatsApp',
    },
    footer: {
      copyright: '© Defibeo 2027',
      terms: 'Terms of use',
      privacy: 'Privacy Policy',
    },
    modals: {
      loginTitle: 'Inloggen bij Defibeo',
      loginSubtitle: 'Toegang tot uw beheer- en traceerbaarheidsomgeving.',
      emailLabel: 'Zakelijk e-mailadres',
      passwordLabel: 'Wachtwoord',
      loginSubmit: 'Inloggen',
      loginSuccess: 'Er is een beveiligde inloglink verzonden.',
      contactTitle: 'Neem contact op',
      contactSubtitle: 'Ons team reageert binnen 24 uur.',
      companyLabel: 'Organisatie',
      messageLabel: 'Uw vraag',
      contactSubmit: 'Verzoek verzenden',
      contactSuccess: 'Bedankt, uw aanvraag is ontvangen.',
      orBookCall: 'Of plan direct een gesprek',
      trialTitle: 'Probeer Defibeo',
      trialSubtitle: 'Uw demo-omgeving staat binnen 24 uur klaar.',
      trialSubmit: 'Toegang aanvragen',
      trialSuccess: 'Uw proefaanvraag is bevestigd.',
      close: 'Sluiten',
      termsTitle: 'Gebruiksvoorwaarden',
      privacyTitle: 'Privacybeleid',
    },
  },
  ES: {
    nav: {
      login: 'Acceso al software',
    },
    hero: {
      titleLine1: 'Software líder del sector',
      titleLine2Prefix: 'para ',
      titleLine2Cycling: ['la trazabilidad', 'el mantenimiento', 'la gestión'],
      titleLine2Suffix: ' de',
      titleLine3: 'desfibriladores',
      cta: 'Reserve una presentación',
    },
    booking: {
      topLine1: 'Creamos su entorno.',
      topLine2: 'Y comience en 24h.',
      reserveLine1: 'Reserve',
      reserveLine2: 'Una Llamada',
      description: 'Una presentación personalizada del software en pantalla compartida.',
      duration: '30 min',
      platform: 'Google Meet',
      openSuffix: 'libres',
      weekdays: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
      months: [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
      ],
      fullWeekdays: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
      confirmHeading: 'Confirme su horario',
      namePlaceholder: 'Nombre completo',
      emailPlaceholder: 'Correo profesional',
      confirmButton: 'Confirmar',
      backButton: 'Volver',
      confirmedTitle: 'Llamada reservada',
      confirmedSubtitle: 'Una invitación de Google Meet está lista para su horario.',
      bookAnother: 'Cambiar horario',
    },
    div2: {
      title: 'Un software sí, pero no solo eso.',
      body: 'En el terreno, juntos para una presentación detallada del software y sus capacidades de personalización.',
      cta: 'Solicitar llamada',
    },
    div3: {
      title: 'Robusto y redundante',
      body: 'Tomémonos un momento juntos para una presentación detallada del software y sus capacidades de personalización.',
      cta: 'Cree su cuenta',
    },
    div4: {
      title: 'Fácil e intuitivo',
      body: 'Tomémonos un momento juntos para una presentación detallada del software y sus capacidades de personalización.',
      cta: 'Planificar una demo',
      cards: [
        {
          title: 'Trazabilidad',
          body: 'Seguimiento integral en tiempo real de cada dispositivo y consumible.',
        },
        {
          title: 'Gestión externa',
          body: 'Supervisión centralizada del parque y alertas automáticas de cumplimiento.',
        },
        {
          title: 'Mantenimiento',
          body: 'Inspecciones programadas, informes de campo y alertas preventivas.',
        },
      ],
      featuresPrefix: 'Y más de ',
      featuresCount: '300',
      featuresSuffix: ' funcionalidades',
      featuresLine2: 'incluidas en todos los planes',
    },
    div5: {
      headerCta: 'Abrir una cuenta',
      stat1Number: '+15M',
      stat1Title: 'Datos transparentes',
      stat1Body: 'Tomémonos un momento juntos para una presentación detallada del software y sus capacidades de personalización.',
      stat1Cta: 'Conexión',
      stat2Number: '+130k',
      stat2Title: 'Líder en 3 países',
      stat2Body: 'Tomémonos un momento juntos para una presentación detallada del software y sus capacidades de personalización.',
      stat2Cta: 'Asistencia',
    },
    contactMenu: {
      email: 'Email',
      whatsapp: 'WhatsApp',
    },
    footer: {
      copyright: '© Defibeo 2027',
      terms: 'Terms of use',
      privacy: 'Privacy Policy',
    },
    modals: {
      loginTitle: 'Acceso a Defibeo',
      loginSubtitle: 'Acceda a su espacio de gestión y trazabilidad.',
      emailLabel: 'Correo profesional',
      passwordLabel: 'Contraseña',
      loginSubmit: 'Entrar',
      loginSuccess: 'Se ha enviado un enlace seguro a su correo.',
      contactTitle: 'Hable con nuestro equipo',
      contactSubtitle: 'Respondemos en menos de 24 horas laborables.',
      companyLabel: 'Organización',
      messageLabel: 'Su consulta',
      contactSubmit: 'Enviar solicitud',
      contactSuccess: 'Gracias, hemos recibido su solicitud.',
      orBookCall: 'O reservar una llamada directamente',
      trialTitle: 'Pruebe Defibeo',
      trialSubtitle: 'Creamos su entorno de demostración en 24 horas.',
      trialSubmit: 'Solicitar acceso',
      trialSuccess: 'Solicitud de prueba confirmada.',
      close: 'Cerrar',
      termsTitle: 'Condiciones de uso',
      privacyTitle: 'Política de privacidad',
    },
  },
  PT: {
    nav: {
      login: 'Acesso ao software',
    },
    hero: {
      titleLine1: 'Software líder do setor',
      titleLine2Prefix: 'para ',
      titleLine2Cycling: ['rastreabilidade', 'manutenção', 'gestão'],
      titleLine2Suffix: ' de',
      titleLine3: 'desfibrilhadores',
      cta: 'Agende uma apresentação',
    },
    booking: {
      topLine1: 'Criamos o seu ambiente.',
      topLine2: 'E comece em 24h.',
      reserveLine1: 'Agende',
      reserveLine2: 'Uma Chamada',
      description: 'Uma apresentação personalizada do software com partilha de ecrã.',
      duration: '30 min',
      platform: 'Google Meet',
      openSuffix: 'livres',
      weekdays: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'],
      months: [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
      ],
      fullWeekdays: ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'],
      confirmHeading: 'Confirme o seu horário',
      namePlaceholder: 'Nome completo',
      emailPlaceholder: 'Email profissional',
      confirmButton: 'Confirmar',
      backButton: 'Voltar',
      confirmedTitle: 'Chamada agendada',
      confirmedSubtitle: 'Um convite Google Meet foi preparado para o seu horário.',
      bookAnother: 'Alterar horário',
    },
    div2: {
      title: 'Um software sim, mas não só.',
      body: 'No terreno, juntos para uma apresentação detalhada do software e das suas capacidades de personalização.',
      cta: 'Pedir chamada',
    },
    div3: {
      title: 'Robusto e redundante',
      body: 'Vamos reservar um momento juntos para uma apresentação detalhada do software e das suas opções de personalização.',
      cta: 'Crie a sua conta',
    },
    div4: {
      title: 'Fácil e intuitivo',
      body: 'Vamos reservar um momento juntos para uma apresentação detalhada do software e das suas opções de personalização.',
      cta: 'Agendar apresentação',
      cards: [
        {
          title: 'Rastreabilidade',
          body: 'Monitorização completa em tempo real de cada equipamento e consumível.',
        },
        {
          title: 'Gestão dedicada',
          body: 'Supervisão centralizada do parque e notificações automáticas de conformidade.',
        },
        {
          title: 'Manutenção',
          body: 'Inspeções programadas, relatórios de campo e alertas preventivos.',
        },
      ],
      featuresPrefix: 'E mais de ',
      featuresCount: '300',
      featuresSuffix: ' funcionalidades',
      featuresLine2: 'incluídas em todos os planos',
    },
    div5: {
      headerCta: 'Abrir uma conta',
      stat1Number: '+15M',
      stat1Title: 'Dados cristalinos',
      stat1Body: 'Vamos reservar um momento juntos para uma apresentação detalhada do software e das suas opções de personalização.',
      stat1Cta: 'Entrar',
      stat2Number: '+130k',
      stat2Title: 'Líder em 3 países',
      stat2Body: 'Vamos reservar um momento juntos para uma apresentação detalhada do software e das suas opções de personalização.',
      stat2Cta: 'Assistência',
    },
    contactMenu: {
      email: 'Email',
      whatsapp: 'WhatsApp',
    },
    footer: {
      copyright: '© Defibeo 2027',
      terms: 'Terms of use',
      privacy: 'Privacy Policy',
    },
    modals: {
      loginTitle: 'Entrar na Defibeo',
      loginSubtitle: 'Aceda ao seu espaço de gestão e rastreabilidade.',
      emailLabel: 'Email profissional',
      passwordLabel: 'Palavra-passe',
      loginSubmit: 'Entrar',
      loginSuccess: 'Link seguro enviado para o seu email.',
      contactTitle: 'Fale com a nossa equipa',
      contactSubtitle: 'Respondemos em menos de 24 horas úteis.',
      companyLabel: 'Organização',
      messageLabel: 'A sua mensagem',
      contactSubmit: 'Enviar pedido',
      contactSuccess: 'Obrigado, o seu pedido foi registado.',
      orBookCall: 'Ou agendar diretamente uma chamada',
      trialTitle: 'Experimente a Defibeo',
      trialSubtitle: 'Criamos o seu ambiente de demonstração em 24 horas.',
      trialSubmit: 'Pedir acesso',
      trialSuccess: 'O seu pedido de teste foi confirmado.',
      close: 'Fechar',
      termsTitle: 'Termos de utilização',
      privacyTitle: 'Política de privacidade',
    },
  },
};
