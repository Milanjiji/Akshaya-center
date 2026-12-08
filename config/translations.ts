import { CENTRE_CONFIG } from "./centre";

export type Locale = "en" | "ml";

export type ServiceCategoryId =
  | "all"
  | "certificates"
  | "aadhaar-pan"
  | "bills"
  | "welfare"
  | "education"
  | "other";

export interface ServiceItem {
  id: string;
  category: Exclude<ServiceCategoryId, "all">;
  title: string;
  description: string;
  documentsCount: number;
  fee: string;
  href: string;
}

export interface ChecklistPreviewItem {
  id: string;
  title: string;
  documents: string[];
  downloadLabel: string;
  downloadHref: string;
}

export interface AnnouncementItem {
  id: string;
  date: string;
  categoryLabel: string;
  categoryVariant: "warning" | "info" | "error" | "success";
  title: string;
  excerpt: string;
  href: string;
}

export interface PortalLinkItem {
  id: string;
  name: string;
  description: string;
  href: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  rating: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface TranslationContent {
  nav: {
    links: {
      home: string;
      services: string;
      book: string;
      announcements: string;
      about: string;
      contact: string;
    };
    cta: string;
    languageToggle: string;
    openMenu: string;
    closeMenu: string;
  };
  auth: {
    login: string;
    signup: string;
    myApplications: string;
    adminPanel: string;
    logout: string;
    loginTitle: string;
    signupTitle: string;
    usernameLabel: string;
    usernameRule: string;
    phoneLabel: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    fullNameLabel: string;
    forgotPasswordHelp: string;
    noAccount: string;
    haveAccount: string;
    accountWelcome: string;
    memberSince: string;
    emptyApplicationsTitle: string;
    emptyApplicationsDesc: string;
    browseServices: string;
    applyAuthTitle: string;
    applyAuthDesc: string;
  };
  mobileBar: {
    call: string;
    whatsapp: string;
    directions: string;
  };
  hero: {
    badge: string;
    headingPrimary: string;
    headingMuted: string;
    subtext: string;
    searchLabel: string;
    searchPlaceholder: string;
    noSearchResults: string;
    bookCta: string;
    callCta: string;
    openNow: string;
    closedNow: string;
    todayLabel: string;
    imageAltPrimary: string;
    imageAltSecondary: string;
    imageAltTertiary: string;
  };
  quickInfo: {
    hoursLabel: string;
    hoursValue: string;
    locationLabel: string;
    locationValue: string;
    phoneLabel: string;
    phoneValue: string;
    privacyLabel: string;
    privacyValue: string;
  };
  services: {
    badge: string;
    heading: string;
    subtext: string;
    categories: Array<{ id: ServiceCategoryId; label: string }>;
    documentsLabel: (count: number) => string;
    viewService: string;
    viewAll: string;
    items: ServiceItem[];
  };
  howItWorks: {
    badge: string;
    heading: string;
    steps: Array<{ label: string; description: string }>;
  };
  checklist: {
    badge: string;
    headingPrimary: string;
    headingMuted: string;
    subtext: string;
    items: ChecklistPreviewItem[];
  };
  whyUs: {
    badge: string;
    headingPrimary: string;
    headingMuted: string;
    features: Array<{ id: string; title: string; description: string }>;
    stats: Array<{ value: string; title: string; description: string }>;
  };
  announcements: {
    badge: string;
    heading: string;
    readMore: string;
    viewAll: string;
    items: AnnouncementItem[];
  };
  track: {
    badge: string;
    heading: string;
    note: string;
    openPortal: string;
    portals: PortalLinkItem[];
  };
  testimonials: {
    badge: string;
    heading: string;
    ratingCaption: string;
    googleLinkLabel: string;
    items: TestimonialItem[];
  };
  faq: {
    badge: string;
    heading: string;
    items: FaqItem[];
  };
  location: {
    badge: string;
    heading: string;
    addressLabel: string;
    landmarkLabel: string;
    phoneLabel: string;
    whatsappLabel: string;
    emailLabel: string;
    hoursHeading: string;
    hoursRows: Array<{ days: string; time: string }>;
    directionsCta: string;
    callCta: string;
    whatsappCta: string;
    loadMapCta: string;
    mapPlaceholder: string;
  };
  ctaBanner: {
    heading: string;
    subtext: string;
    button: string;
  };
  footer: {
    description: string;
    quickLinksTitle: string;
    servicesLinksTitle: string;
    contactTitle: string;
    privacyLink: string;
    disclaimerLink: string;
    disclaimerText: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationContent> = {
  en: {
    nav: {
      links: {
        home: "Home",
        services: "Services",
        book: "Book Appointment",
        announcements: "Announcements",
        about: "About",
        contact: "Contact",
      },
      cta: "Book Appointment",
      languageToggle: "മല",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
    },
    auth: {
      login: "Log in",
      signup: "Create account",
      myApplications: "My Applications",
      adminPanel: "Admin panel",
      logout: "Log out",
      loginTitle: "Log in to your account",
      signupTitle: "Create your account",
      usernameLabel: "Username",
      usernameRule: "3–20 characters, lowercase letters, numbers and underscore only, starting with a letter.",
      phoneLabel: "Mobile Number",
      passwordLabel: "Password",
      confirmPasswordLabel: "Confirm Password",
      fullNameLabel: "Full Name (Optional)",
      forgotPasswordHelp: `Forgot your password? Visit the centre or call ${CENTRE_CONFIG.phone} for help.`,
      noAccount: "New to Akshaya Center?",
      haveAccount: "Already have an account?",
      accountWelcome: "Welcome",
      memberSince: "Member since",
      emptyApplicationsTitle: "Your applications will appear here.",
      emptyApplicationsDesc: "Once you submit a service request, you can track its status from here.",
      browseServices: "Browse Services",
      applyAuthTitle: "Log in to submit your application",
      applyAuthDesc: "Create an account or log in with your mobile number so your application is saved to your profile.",
    },
    mobileBar: {
      call: "Call",
      whatsapp: "WhatsApp",
      directions: "Directions",
    },
    hero: {
      badge: "Authorised Akshaya Centre",
      headingPrimary: "All your government services,",
      headingMuted: "in one trusted place.",
      subtext:
        "Certificates, Aadhaar & PAN help, utility bill payments and welfare applications handled clearly and quickly.",
      searchLabel: "Search for a service",
      searchPlaceholder: "Search a service, e.g. income certificate",
      noSearchResults: "No matching services found. Try another keyword.",
      bookCta: "Book Appointment",
      callCta: "Call Now",
      openNow: "Open now",
      closedNow: "Closed now",
      todayLabel: "Today",
      imageAltPrimary: "Citizens assisted at the service desk",
      imageAltSecondary: "Verified digital documentation support",
      imageAltTertiary: "Friendly staff at Akshaya Centre",
    },
    quickInfo: {
      hoursLabel: "Opening Hours",
      hoursValue: CENTRE_CONFIG.hoursDisplay,
      locationLabel: "Location",
      locationValue: CENTRE_CONFIG.location,
      phoneLabel: "Phone",
      phoneValue: CENTRE_CONFIG.phone,
      privacyLabel: "Data Safety",
      privacyValue: "Documents handled securely",
    },
    services: {
      badge: "Services",
      heading: "Popular services",
      subtext:
        "Check required documents and visit with everything ready.",
      categories: [
        { id: "all", label: "All" },
        { id: "certificates", label: "Certificates" },
        { id: "aadhaar-pan", label: "Aadhaar & PAN" },
        { id: "bills", label: "Bill Payments" },
        { id: "welfare", label: "Welfare & Pension" },
        { id: "education", label: "Education & Scholarships" },
        { id: "other", label: "Other" },
      ],
      documentsLabel: (count) => `Documents: ${count} needed`,
      viewService: "View details",
      viewAll: "View all services",
      items: [
        {
          id: "income-certificate",
          category: "certificates",
          title: "Income Certificate",
          description: "e-District application for scholarships, welfare and official use.",
          documentsCount: 4,
          fee: "Govt + Service Fee",
          href: "#checklist",
        },
        {
          id: "caste-certificate",
          category: "certificates",
          title: "Caste Certificate",
          description: "Community and caste verification through village & taluk offices.",
          documentsCount: 4,
          fee: "Govt + Service Fee",
          href: "#checklist",
        },
        {
          id: "nativity-certificate",
          category: "certificates",
          title: "Nativity Certificate",
          description: "Proof of birth and permanent residence in Kerala.",
          documentsCount: 3,
          fee: "Govt + Service Fee",
          href: "#checklist",
        },
        {
          id: "aadhaar-update",
          category: "aadhaar-pan",
          title: "Aadhaar Update",
          description: "Address, mobile number linkage and demographic correction help.",
          documentsCount: 2,
          fee: "UIDAI Fee",
          href: "#checklist",
        },
        {
          id: "pan-card",
          category: "aadhaar-pan",
          title: "PAN Card",
          description: "New PAN application, correction or Aadhaar-PAN linking.",
          documentsCount: 3,
          fee: "Standard Fee",
          href: "#checklist",
        },
        {
          id: "kseb-bill",
          category: "bills",
          title: "KSEB Bill Payment",
          description: "Instant electricity bill payment with printed receipt.",
          documentsCount: 1,
          fee: "Bill + Service Fee",
          href: "#checklist",
        },
        {
          id: "scholarship-application",
          category: "education",
          title: "Scholarship Application",
          description: "State and central student scholarship form filing and renewal.",
          documentsCount: 5,
          fee: "Service Fee",
          href: "#checklist",
        },
        {
          id: "pension-application",
          category: "welfare",
          title: "Pension Application",
          description: "Social security, elderly and welfare pension registration.",
          documentsCount: 4,
          fee: "Service Fee",
          href: "#checklist",
        },
      ],
    },
    howItWorks: {
      badge: "Process",
      heading: "How it works",
      steps: [
        {
          label: "Find your service",
          description: "Search or browse the service you need.",
        },
        {
          label: "Check the documents list",
          description: "Verify the originals and copies to bring.",
        },
        {
          label: "Book a slot or walk in",
          description: "Reserve a time or visit during working hours.",
        },
        {
          label: "Get it done and track status",
          description: "Receive your acknowledgement and track online.",
        },
      ],
    },
    checklist: {
      badge: "Document Checklist",
      headingPrimary: "Know what to bring",
      headingMuted: "before you come",
      subtext:
        "Save an extra trip by checking the exact documents needed for common applications.",
      items: [
        {
          id: "chk-income",
          title: "Income Certificate",
          documents: [
            "Aadhaar Card of applicant",
            "Ration Card (all pages)",
            "Salary / income declaration or employer certificate",
            "Recent land tax receipt (if applicable)",
          ],
          downloadLabel: "Download checklist",
          downloadHref: "#contact",
        },
        {
          id: "chk-aadhaar",
          title: "Aadhaar Address Update",
          documents: [
            "Original Aadhaar Card",
            "Valid Proof of Address (Ration Card / Voter ID / Passport / Bank Passbook)",
          ],
          downloadLabel: "Download checklist",
          downloadHref: "#contact",
        },
        {
          id: "chk-pan",
          title: "New PAN Card Application",
          documents: [
            "Aadhaar Card with linked mobile number",
            "2 recent passport-size photographs",
            "Date of birth proof (SSLC / Birth Certificate)",
          ],
          downloadLabel: "Download checklist",
          downloadHref: "#contact",
        },
        {
          id: "chk-scholarship",
          title: "Scholarship Application",
          documents: [
            "Student Aadhaar Card & Bank Passbook",
            "Previous year mark list",
            "Income & Caste Certificate",
            "Bonafide certificate from institution",
          ],
          downloadLabel: "Download checklist",
          downloadHref: "#contact",
        },
      ],
    },
    whyUs: {
      badge: "Why Choose Us",
      headingPrimary: "Dependable service,",
      headingMuted: "built for everyone",
      features: [
        {
          id: "staff",
          title: "Trained & certified staff",
          description: "Experienced operators who guide elders and first-time applicants patiently.",
        },
        {
          id: "charges",
          title: "Transparent charges",
          description: "Clear government and Akshaya service fees explained before applying.",
        },
        {
          id: "speed",
          title: "Quick processing",
          description: "Careful document verification to reduce rejections and repeat visits.",
        },
        {
          id: "privacy",
          title: "Data privacy",
          description: "Your certificates, IDs and personal records are never shared or stored unnecessarily.",
        },
      ],
      stats: [
        {
          value: `${CENTRE_CONFIG.stats.years}+`,
          title: "Years serving",
          description: "Trusted neighbourhood digital assistance.",
        },
        {
          value: `${CENTRE_CONFIG.stats.customers}+`,
          title: "People helped",
          description: "Citizens assisted across certificates and bills.",
        },
        {
          value: `${CENTRE_CONFIG.stats.services}+`,
          title: "Services",
          description: "State, central and utility services under one roof.",
        },
      ],
    },
    announcements: {
      badge: "Announcements",
      heading: "Latest updates",
      readMore: "Read more",
      viewAll: "View all announcements",
      items: [
        {
          id: "ann-1",
          date: "15 Dec 2026",
          categoryLabel: "Deadline",
          categoryVariant: "warning",
          title: "Scholarship renewal window closing soon",
          excerpt: "Bring your latest mark list and bank passbook copy before the portal deadline.",
          href: "#contact",
        },
        {
          id: "ann-2",
          date: "08 Dec 2026",
          categoryLabel: "New Scheme",
          categoryVariant: "info",
          title: "Welfare pension e-KYC verification open",
          excerpt: "Biometric and Aadhaar verification available during all working hours.",
          href: "#contact",
        },
        {
          id: "ann-3",
          date: "01 Dec 2026",
          categoryLabel: "Holiday",
          categoryVariant: "error",
          title: "Public holiday notice for upcoming festival",
          excerpt: "Centre remains closed on the notified state holiday; normal hours resume next day.",
          href: "#contact",
        },
      ],
    },
    track: {
      badge: "Track Status",
      heading: "Track your application",
      note: "Status is checked on official government portals.",
      openPortal: "Open portal",
      portals: [
        {
          id: "edistrict",
          name: "e-District Kerala",
          description: "Income, Caste, Nativity and revenue certificates",
          href: "https://edistrict.kerala.gov.in/",
        },
        {
          id: "uidai",
          name: "UIDAI (Aadhaar)",
          description: "Check Aadhaar update or enrolment status",
          href: "https://myaadhaar.uidai.gov.in/",
        },
        {
          id: "nsp",
          name: "National Scholarship Portal",
          description: "Track central & state scholarship status",
          href: "https://scholarships.gov.in/",
        },
        {
          id: "kseb",
          name: "KSEB",
          description: "View electricity bills and payment receipts",
          href: "https://wss.kseb.in/",
        },
      ],
    },
    testimonials: {
      badge: "Reviews",
      heading: "What citizens say",
      ratingCaption: `Rated ${CENTRE_CONFIG.stats.rating} on Google`,
      googleLinkLabel: "Read reviews on Google",
      items: [
        {
          id: "rev-1",
          quote: "Very helpful staff. They checked my documents first and completed my income certificate in minutes.",
          author: "Rajan Nair",
          role: "Local Resident",
          rating: 5,
        },
        {
          id: "rev-2",
          quote: "Clean centre and clear fee details. My parents were assisted patiently with their pension KYC.",
          author: "Meera Krishnan",
          role: "Citizen",
          rating: 5,
        },
        {
          id: "rev-3",
          quote: "Quick PAN correction and scholarship upload without any confusion.",
          author: "Arjun Das",
          role: "Student",
          rating: 5,
        },
      ],
    },
    faq: {
      badge: "FAQ",
      heading: "Frequently asked questions",
      items: [
        {
          id: "faq-1",
          question: "What documents do I need for an income certificate?",
          answer: "Please bring your Aadhaar Card, Ration Card, and proof of family income or salary declaration. Exact requirements may vary by village office.",
        },
        {
          id: "faq-2",
          question: "Can someone apply on my behalf?",
          answer: "Yes, for most certificate applications an immediate family member can apply with all original documents and OTP verification, unless biometric presence is required.",
        },
        {
          id: "faq-3",
          question: "How long does a certificate take?",
          answer: "Most e-District certificates take 3 to 7 working days depending on village and taluk office verification.",
        },
        {
          id: "faq-4",
          question: "Do I need an appointment?",
          answer: "Walk-ins are welcome during working hours, and booking an appointment helps reduce waiting time during busy periods.",
        },
        {
          id: "faq-5",
          question: "What are your charges?",
          answer: "We follow government-approved Akshaya service rates plus applicable statutory portal fees. Exact charges are shared before submission.",
        },
        {
          id: "faq-6",
          question: "Is my data safe?",
          answer: "Yes. Documents are scanned only for your active application and are never shared with third parties.",
        },
      ],
    },
    location: {
      badge: "Visit Us",
      heading: "Location & Contact",
      addressLabel: "Address",
      landmarkLabel: "Nearby Landmark",
      phoneLabel: "Phone",
      whatsappLabel: "WhatsApp",
      emailLabel: "Email",
      hoursHeading: "Opening Hours",
      hoursRows: [
        { days: "Monday – Saturday", time: CENTRE_CONFIG.hoursDisplay },
        { days: "Sunday", time: "Closed" },
        { days: "Public Holidays", time: "Closed" },
      ],
      directionsCta: "Get Directions",
      callCta: "Call",
      whatsappCta: "WhatsApp",
      loadMapCta: "Load map",
      mapPlaceholder: "Tap below to load interactive map (saves mobile data)",
    },
    ctaBanner: {
      heading: "Need help with a government service?",
      subtext: "Book an appointment or call us before you visit so you bring the right documents.",
      button: "Book Appointment",
    },
    footer: {
      description: "Authorised digital citizen service centre offering certificates, ID updates, bill payments and welfare support.",
      quickLinksTitle: "Quick Links",
      servicesLinksTitle: "Popular Services",
      contactTitle: "Contact & Hours",
      privacyLink: "Privacy Policy",
      disclaimerLink: "Disclaimer",
      disclaimerText: "Final approval of applications rests with the respective government departments.",
      copyright: `© 2026 ${CENTRE_CONFIG.centreName}. All rights reserved.`,
    },
  },
  ml: {
    nav: {
      links: {
        home: "ഹോം",
        services: "സേവനങ്ങൾ",
        book: "ബുക്കിംഗ്",
        announcements: "അറിയിപ്പുകൾ",
        about: "ഞങ്ങളെക്കുറിച്ച്",
        contact: "ബന്ധപ്പെടുക",
      },
      cta: "അപ്പോയിന്റ്മെന്റ്",
      languageToggle: "EN",
      openMenu: "മെനു തുറക്കുക",
      closeMenu: "മെനു അടയ്ക്കുക",
    },
    auth: {
      login: "ലോഗിൻ",
      signup: "അക്കൗണ്ട് തുടങ്ങുക",
      myApplications: "എന്റെ അപേക്ഷകൾ",
      adminPanel: "അഡ്മിൻ പാനൽ",
      logout: "ലോഗ് ഔട്ട്",
      loginTitle: "നിങ്ങളുടെ അക്കൗണ്ടിൽ ലോഗിൻ ചെയ്യുക",
      signupTitle: "പുതിയ അക്കൗണ്ട് തുടങ്ങുക",
      usernameLabel: "യൂസർനെയിം",
      usernameRule: "3–20 അക്ഷരങ്ങൾ, ചെറിയ ഇംഗ്ലീഷ് അക്ഷരങ്ങൾ, അക്കങ്ങൾ, അണ്ടർസ്കോർ എന്നിവ മാത്രം (അക്ഷരത്തിൽ തുടങ്ങണം).",
      phoneLabel: "മൊബൈൽ നമ്പർ",
      passwordLabel: "പാസ്‌വേഡ്",
      confirmPasswordLabel: "പാസ്‌വേഡ് ഉറപ്പാക്കുക",
      fullNameLabel: "മുഴുവൻ പേര് (നിർബന്ധമില്ല)",
      forgotPasswordHelp: `പാസ്‌വേഡ് മറന്നോ? കേന്ദ്രത്തിൽ സന്ദർശിക്കുകയോ ${CENTRE_CONFIG.phone} എന്ന നമ്പറിൽ വിളിക്കുകയോ ചെയ്യുക.`,
      noAccount: "പുതിയ ഉപഭോക്താവാണോ?",
      haveAccount: "ഇതിനകം അക്കൗണ്ടുണ്ടോ?",
      accountWelcome: "സ്വാഗതം",
      memberSince: "അംഗത്വ തീയതി",
      emptyApplicationsTitle: "നിങ്ങളുടെ അപേക്ഷകൾ ഇവിടെ കാണാം.",
      emptyApplicationsDesc: "ഒരു സേവനത്തിനായി അപേക്ഷ സമർപ്പിച്ചുകഴിഞ്ഞാൽ അതിന്റെ സ്റ്റാറ്റസ് ഇവിടെ പരിശോധിക്കാം.",
      browseServices: "സേവനങ്ങൾ കാണുക",
      applyAuthTitle: "അപേക്ഷ സമർപ്പിക്കാൻ ലോഗിൻ ചെയ്യുക",
      applyAuthDesc: "നിങ്ങളുടെ അപേക്ഷ പ്രൊഫൈലിൽ സുരക്ഷിതമായി സൂക്ഷിക്കാൻ മൊബൈൽ നമ്പർ ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യുക അല്ലെങ്കിൽ അക്കൗണ്ട് തുടങ്ങുക.",
    },
    mobileBar: {
      call: "വിളിക്കുക",
      whatsapp: "വാട്സാപ്പ്",
      directions: "വഴി",
    },
    hero: {
      badge: "അംഗീകൃത അക്ഷയ കേന്ദ്രം",
      headingPrimary: "എല്ലാ സർക്കാർ സേവനങ്ങളും,",
      headingMuted: "ഒരു വിശ്വസ്ത കേന്ദ്രത്തിൽ.",
      subtext:
        "സർട്ടിഫിക്കറ്റുകൾ, ആധാർ, പാൻ സഹായം, ബിൽ പേയ്മെന്റുകൾ, ക്ഷേമ അപേക്ഷകൾ എന്നിവ വേഗത്തിലും കൃത്യമായും ചെയ്തു നൽകുന്നു.",
      searchLabel: "സേവനം തിരയുക",
      searchPlaceholder: "സേവനം തിരയുക (ഉദാ: വരുമാന സർട്ടിഫിക്കറ്റ്)",
      noSearchResults: "യോജിച്ച സേവനങ്ങളൊന്നും കണ്ടെത്തിയില്ല. മറ്റൊരു വാക്ക് പരീക്ഷിക്കുക.",
      bookCta: "അപ്പോയിന്റ്മെന്റ് എടുക്കുക",
      callCta: "ഇപ്പോൾ വിളിക്കുക",
      openNow: "ഇപ്പോൾ തുറന്നിരിക്കുന്നു",
      closedNow: "ഇപ്പോൾ അടച്ചിരിക്കുന്നു",
      todayLabel: "ഇന്ന്",
      imageAltPrimary: "സേവന കേന്ദ്രത്തിൽ പൗരന്മാർക്ക് സഹായം നൽകുന്നു",
      imageAltSecondary: "ഡിജിറ്റൽ രേഖാ പരിശോധന",
      imageAltTertiary: "അക്ഷയ കേന്ദ്രം ജീവനക്കാർ",
    },
    quickInfo: {
      hoursLabel: "പ്രവർത്തന സമയം",
      hoursValue: "തിങ്കൾ–ശനി, 9:00 AM – 5:00 PM",
      locationLabel: "സ്ഥലം",
      locationValue: CENTRE_CONFIG.location,
      phoneLabel: "ഫോൺ",
      phoneValue: CENTRE_CONFIG.phone,
      privacyLabel: "ഡാറ്റാ സുരക്ഷ",
      privacyValue: "രേഖകൾ സുരക്ഷിതമായി കൈകാര്യം ചെയ്യുന്നു",
    },
    services: {
      badge: "സേവനങ്ങൾ",
      heading: "പ്രധാന സേവനങ്ങൾ",
      subtext:
        "ആവശ്യമായ രേഖകൾ മുൻകൂട്ടി പരിശോധിച്ച് തയ്യാറായി വരൂ.",
      categories: [
        { id: "all", label: "എല്ലാം" },
        { id: "certificates", label: "സർട്ടിഫിക്കറ്റുകൾ" },
        { id: "aadhaar-pan", label: "ആധാർ & പാൻ" },
        { id: "bills", label: "ബിൽ പേയ്മെന്റ്" },
        { id: "welfare", label: "ക്ഷേമ & പെൻഷൻ" },
        { id: "education", label: "വിദ്യാഭ്യാസം & സ്കോളർഷിപ്പ്" },
        { id: "other", label: "മറ്റുള്ളവ" },
      ],
      documentsLabel: (count) => `ആവശ്യമായ രേഖകൾ: ${count}`,
      viewService: "വിശദാംശങ്ങൾ",
      viewAll: "എല്ലാ സേവനങ്ങളും കാണുക",
      items: [
        {
          id: "income-certificate",
          category: "certificates",
          title: "വരുമാന സർട്ടിഫിക്കറ്റ്",
          description: "സ്കോളർഷിപ്പ്, ക്ഷേമ പദ്ധതികൾ, ഔദ്യോഗിക ആവശ്യങ്ങൾ എന്നിവയ്ക്കുള്ള ഇ-ഡിസ്ട്രിക്റ്റ് അപേക്ഷ.",
          documentsCount: 4,
          fee: "സർക്കാർ + സേവന ഫീസ്",
          href: "#checklist",
        },
        {
          id: "caste-certificate",
          category: "certificates",
          title: "ജാതി സർട്ടിഫിക്കറ്റ്",
          description: "വില്ലേജ്, താലൂക്ക് ഓഫീസുകൾ വഴിയുള്ള ജാതി സ്ഥിരീകരണ അപേക്ഷ.",
          documentsCount: 4,
          fee: "സർക്കാർ + സേവന ഫീസ്",
          href: "#checklist",
        },
        {
          id: "nativity-certificate",
          category: "certificates",
          title: "നേറ്റിവിറ്റി സർട്ടിഫിക്കറ്റ്",
          description: "കേരളത്തിലെ ജനനവും സ്ഥിരതാമസവും തെളിയിക്കുന്ന സർട്ടിഫിക്കറ്റ്.",
          documentsCount: 3,
          fee: "സർക്കാർ + സേവന ഫീസ്",
          href: "#checklist",
        },
        {
          id: "aadhaar-update",
          category: "aadhaar-pan",
          title: "ആധാർ പുതുക്കൽ",
          description: "വിലാസം, മൊബൈൽ നമ്പർ, പേര് എന്നിവ തിരുത്തുന്നതിനുള്ള സഹായം.",
          documentsCount: 2,
          fee: "UIDAI ഫീസ്",
          href: "#checklist",
        },
        {
          id: "pan-card",
          category: "aadhaar-pan",
          title: "പാൻ കാർഡ്",
          description: "പുതിയ പാൻ അപേക്ഷ, തിരുത്തൽ, ആധാർ-പാൻ ലിങ്കിംഗ്.",
          documentsCount: 3,
          fee: "സ്റ്റാൻഡേർഡ് ഫീസ്",
          href: "#checklist",
        },
        {
          id: "kseb-bill",
          category: "bills",
          title: "കെ.എസ്.ഇ.ബി ബിൽ",
          description: "രസീതോടു കൂടി ഉടനടി വൈദ്യുതി ബിൽ അടയ്ക്കാം.",
          documentsCount: 1,
          fee: "ബിൽ + സേവന ഫീസ്",
          href: "#checklist",
        },
        {
          id: "scholarship-application",
          category: "education",
          title: "സ്കോളർഷിപ്പ് അപേക്ഷ",
          description: "സംസ്ഥാന-കേന്ദ്ര വിദ്യാർത്ഥി സ്കോളർഷിപ്പ് അപേക്ഷയും പുതുക്കലും.",
          documentsCount: 5,
          fee: "സേവന ഫീസ്",
          href: "#checklist",
        },
        {
          id: "pension-application",
          category: "welfare",
          title: "പെൻഷൻ അപേക്ഷ",
          description: "സാമൂഹ്യ സുരക്ഷാ, വാർദ്ധക്യ, ക്ഷേമ പെൻഷൻ രജിസ്ട്രേഷൻ.",
          documentsCount: 4,
          fee: "സേവന ഫീസ്",
          href: "#checklist",
        },
      ],
    },
    howItWorks: {
      badge: "നടപടിക്രമം",
      heading: "സേവനം എങ്ങനെ ലഭിക്കും",
      steps: [
        {
          label: "സേവനം കണ്ടെത്തുക",
          description: "നിങ്ങൾക്ക് ആവശ്യമുള്ള സേവനം തിരയുകയോ തിരഞ്ഞെടുക്കുകയോ ചെയ്യുക.",
        },
        {
          label: "രേഖകൾ പരിശോധിക്കുക",
          description: "കൊണ്ടുവരേണ്ട അസ്സൽ രേഖകളും പകർപ്പുകളും ഉറപ്പാക്കുക.",
        },
        {
          label: "സമയം ബുക്ക് ചെയ്യുക",
          description: "അപ്പോയിന്റ്മെന്റ് എടുക്കുകയോ പ്രവർത്തി സമയത്ത് നേരിട്ട് വരുകയോ ചെയ്യുക.",
        },
        {
          label: "രസീത് വാങ്ങി ട്രാക്ക് ചെയ്യുക",
          description: "അപേക്ഷാ രസീത് വാങ്ങി ഓൺലൈനായി സ്റ്റാറ്റസ് പരിശോധിക്കുക.",
        },
      ],
    },
    checklist: {
      badge: "രേഖകളുടെ പട്ടിക",
      headingPrimary: "വരുന്നതിന് മുമ്പ്",
      headingMuted: "വേണ്ട രേഖകൾ അറിയുക",
      subtext:
        "പ്രധാന അപേക്ഷകൾക്ക് ആവശ്യമായ കൃത്യമായ രേഖകൾ ഇവിടെ പരിശോധിച്ച് സമയം ലാഭിക്കാം.",
      items: [
        {
          id: "chk-income",
          title: "വരുമാന സർട്ടിഫിക്കറ്റ്",
          documents: [
            "അപേക്ഷകന്റെ ആധാർ കാർഡ്",
            "റേഷൻ കാർഡ് (എല്ലാ പേജുകളും)",
            "വരുമാന സത്യവാങ്മൂലം അല്ലെങ്കിൽ ശമ്പള സർട്ടിഫിക്കറ്റ്",
            "ഭൂനികുതി രസീത് (ബാധകമെങ്കിൽ)",
          ],
          downloadLabel: "പട്ടിക ഡൗൺലോഡ് ചെയ്യുക",
          downloadHref: "#contact",
        },
        {
          id: "chk-aadhaar",
          title: "ആധാർ വിലാസം മാറ്റൽ",
          documents: [
            "അസ്സൽ ആധാർ കാർഡ്",
            "വിലാസം തെളിയിക്കുന്ന രേഖ (റേഷൻ കാർഡ് / വോട്ടർ ഐഡി / പാസ്പോർട്ട് / ബാങ്ക് പാസ്ബുക്ക്)",
          ],
          downloadLabel: "പട്ടിക ഡൗൺലോഡ് ചെയ്യുക",
          downloadHref: "#contact",
        },
        {
          id: "chk-pan",
          title: "പുതിയ പാൻ കാർഡ് അപേക്ഷ",
          documents: [
            "മൊബൈൽ നമ്പർ ലിങ്ക് ചെയ്ത ആധാർ കാർഡ്",
            "2 പുതിയ പാസ്പോർട്ട് സൈസ് ഫോട്ടോകൾ",
            "ജനനത്തീയതി തെളിവ് (SSLC / ജനന സർട്ടിഫിക്കറ്റ്)",
          ],
          downloadLabel: "പട്ടിക ഡൗൺലോഡ് ചെയ്യുക",
          downloadHref: "#contact",
        },
        {
          id: "chk-scholarship",
          title: "സ്കോളർഷിപ്പ് അപേക്ഷ",
          documents: [
            "വിദ്യാർത്ഥിയുടെ ആധാർ കാർഡും ബാങ്ക് പാസ്ബുക്കും",
            "മുൻ വർഷത്തെ മാർക്ക് ലിസ്റ്റ്",
            "വരുമാനവും ജാതിയും തെളിയിക്കുന്ന സർട്ടിഫിക്കറ്റുകൾ",
            "വിദ്യാഭ്യാസ സ്ഥാപനത്തിൽ നിന്നുള്ള ബോണഫൈഡ് സർട്ടിഫിക്കറ്റ്",
          ],
          downloadLabel: "പട്ടിക ഡൗൺലോഡ് ചെയ്യുക",
          downloadHref: "#contact",
        },
      ],
    },
    whyUs: {
      badge: "എന്തുകൊണ്ട് ഞങ്ങൾ",
      headingPrimary: "വിശ്വസ്തമായ സേവനം,",
      headingMuted: "എല്ലാവർക്കും വേണ്ടി",
      features: [
        {
          id: "staff",
          title: "പരിശീലനം ലഭിച്ച ജീവനക്കാർ",
          description: "മുതിർന്നവർക്കും ആദ്യമായി വരുന്നവർക്കും ക്ഷമയോടെ സഹായം നൽകുന്ന പരിചയസമ്പന്നർ.",
        },
        {
          id: "charges",
          title: "സുതാര്യമായ നിരക്കുകൾ",
          description: "അപേക്ഷിക്കുന്നതിന് മുമ്പ് തന്നെ സർക്കാർ ഫീസും സേവന ഫീസും വ്യക്തമായി അറിയിക്കുന്നു.",
        },
        {
          id: "speed",
          title: "വേഗത്തിലുള്ള സേവനം",
          description: "രേഖകൾ കൃത്യമായി പരിശോധിച്ച് അപേക്ഷകൾ നിരസിക്കപ്പെടുന്നത് ഒഴിവാക്കുന്നു.",
        },
        {
          id: "privacy",
          title: "ഡാറ്റാ സ്വകാര്യത",
          description: "നിങ്ങളുടെ സർട്ടിഫിക്കറ്റുകളും വ്യക്തിഗത വിവരങ്ങളും പൂർണ്ണമായും സുരക്ഷിതമാണ്.",
        },
      ],
      stats: [
        {
          value: `${CENTRE_CONFIG.stats.years}+`,
          title: "വർഷത്തെ സേവനം",
          description: "പ്രദേശവാസികൾക്ക് വിശ്വസ്തമായ ഡിജിറ്റൽ സഹായം.",
        },
        {
          value: `${CENTRE_CONFIG.stats.customers}+`,
          title: "ഉപഭോക്താക്കൾ",
          description: "സർട്ടിഫിക്കറ്റുകളും ബില്ലുകളുമായി സഹായം ലഭിച്ചവർ.",
        },
        {
          value: `${CENTRE_CONFIG.stats.services}+`,
          title: "സേവനങ്ങൾ",
          description: "സംസ്ഥാന-കേന്ദ്ര-യൂട്ടിലിറ്റി സേവനങ്ങൾ ഒരു കുടക്കീഴിൽ.",
        },
      ],
    },
    announcements: {
      badge: "അറിയിപ്പുകൾ",
      heading: "പുതിയ വിവരങ്ങൾ",
      readMore: "കൂടുതൽ വായിക്കുക",
      viewAll: "എല്ലാ അറിയിപ്പുകളും കാണുക",
      items: [
        {
          id: "ann-1",
          date: "15 Dec 2026",
          categoryLabel: "അവസാന തീയതി",
          categoryVariant: "warning",
          title: "സ്കോളർഷിപ്പ് പുതുക്കൽ അവസാന തീയതി അടുക്കുന്നു",
          excerpt: "അവസാന തീയതിക്ക് മുമ്പ് മാർക്ക് ലിസ്റ്റും ബാങ്ക് പാസ്ബുക്ക് പകർപ്പും കൊണ്ടുവരിക.",
          href: "#contact",
        },
        {
          id: "ann-2",
          date: "08 Dec 2026",
          categoryLabel: "പുതിയ പദ്ധതി",
          categoryVariant: "info",
          title: "ക്ഷേമ പെൻഷൻ ഇ-കെവൈസി മസ്റ്ററിംഗ് ആരംഭിച്ചു",
          excerpt: "പ്രവർത്തി സമയങ്ങളിൽ ബയോമെട്രിക്, ആധാർ പരിശോധന ലഭ്യമാണ്.",
          href: "#contact",
        },
        {
          id: "ann-3",
          date: "01 Dec 2026",
          categoryLabel: "അവധി",
          categoryVariant: "error",
          title: "വരാനിരിക്കുന്ന പൊതു അവധി അറിയിപ്പ്",
          excerpt: "സംസ്ഥാന പൊതു അവധി ദിവസം കേന്ദ്രം അടഞ്ഞിരിക്കും; അടുത്ത ദിവസം പതിവുപോലെ തുറക്കും.",
          href: "#contact",
        },
      ],
    },
    track: {
      badge: "സ്റ്റാറ്റസ് പരിശോധന",
      heading: "അപേക്ഷ ട്രാക്ക് ചെയ്യുക",
      note: "ഔദ്യോഗിക സർക്കാർ പോർട്ടലുകളിലാണ് സ്റ്റാറ്റസ് പരിശോധിക്കുന്നത്.",
      openPortal: "പോർട്ടൽ തുറക്കുക",
      portals: [
        {
          id: "edistrict",
          name: "ഇ-ഡിസ്ട്രിക്റ്റ് കേരളം",
          description: "വരുമാനം, ജാതി, നേറ്റിവിറ്റി, റവന്യൂ സർട്ടിഫിക്കറ്റുകൾ",
          href: "https://edistrict.kerala.gov.in/",
        },
        {
          id: "uidai",
          name: "UIDAI (ആധാർ)",
          description: "ആധാർ പുതുക്കൽ സ്റ്റാറ്റസ് പരിശോധിക്കുക",
          href: "https://myaadhaar.uidai.gov.in/",
        },
        {
          id: "nsp",
          name: "നാഷണൽ സ്കോളർഷിപ്പ് പോർട്ടൽ",
          description: "കേന്ദ്ര-സംസ്ഥാന സ്കോളർഷിപ്പ് സ്റ്റാറ്റസ്",
          href: "https://scholarships.gov.in/",
        },
        {
          id: "kseb",
          name: "കെ.എസ്.ഇ.ബി (KSEB)",
          description: "വൈദ്യുതി ബില്ലുകളും പേയ്മെന്റ് രസീതുകളും കാണുക",
          href: "https://wss.kseb.in/",
        },
      ],
    },
    testimonials: {
      badge: "അഭിപ്രായങ്ങൾ",
      heading: "പൗരന്മാരുടെ അഭിപ്രായങ്ങൾ",
      ratingCaption: `ഗൂഗിളിൽ ${CENTRE_CONFIG.stats.rating} റേറ്റിംഗ്`,
      googleLinkLabel: "ഗൂഗിൾ റിവ്യൂകൾ കാണുക",
      items: [
        {
          id: "rev-1",
          quote: "വളരെ സഹായകരമായ ജീവനക്കാർ. രേഖകൾ കൃത്യമായി പരിശോധിച്ച് മിനിറ്റുകൾക്കുള്ളിൽ വരുമാന സർട്ടിഫിക്കറ്റ് അപേക്ഷ പൂർത്തിയാക്കി.",
          author: "രാജൻ നായർ",
          role: "പ്രദേശവാസി",
          rating: 5,
        },
        {
          id: "rev-2",
          quote: "വൃത്തിയുള്ള കേന്ദ്രവും വ്യക്തമായ ഫീസ് വിവരങ്ങളും. മാതാപിതാക്കളുടെ പെൻഷൻ കെവൈസി ക്ഷമയോടെ ചെയ്തു നൽകി.",
          author: "മീര കൃഷ്ണൻ",
          role: "ഉപഭോക്താവ്",
          rating: 5,
        },
        {
          id: "rev-3",
          quote: "പാൻ തിരുത്തലും സ്കോളർഷിപ്പ് അപ്‌ലോഡും യാതൊരു ബുദ്ധിമുട്ടും കൂടാതെ വേഗത്തിൽ ലഭിച്ചു.",
          author: "അർജുൻ ദാസ്",
          role: "വിദ്യാർത്ഥി",
          rating: 5,
        },
      ],
    },
    faq: {
      badge: "സംശയങ്ങൾ",
      heading: "പതിവ് ചോദ്യങ്ങൾ",
      items: [
        {
          id: "faq-1",
          question: "വരുമാന സർട്ടിഫിക്കറ്റിന് എന്തൊക്കെ രേഖകൾ വേണം?",
          answer: "ആധാർ കാർഡ്, റേഷൻ കാർഡ്, കുടുംബ വരുമാന തെളിവ് അല്ലെങ്കിൽ ശമ്പള സർട്ടിഫിക്കറ്റ് എന്നിവ കൊണ്ടുവരുക. വില്ലേജ് ഓഫീസ് അനുസരിച്ച് ചെറിയ മാറ്റങ്ങളുണ്ടാകാം.",
        },
        {
          id: "faq-2",
          question: "മറ്റൊരാൾക്ക് വേണ്ടി അപേക്ഷ നൽകാൻ കഴിയുമോ?",
          answer: "ബയോമെട്രിക് നിർബന്ധമില്ലാത്ത സർട്ടിഫിക്കറ്റുകൾക്ക് അസ്സൽ രേഖകളും ഒ.ടി.പി സ്ഥിരീകരണവുമായി കുടുംബാംഗത്തിന് അപേക്ഷിക്കാം.",
        },
        {
          id: "faq-3",
          question: "ഒരു സർട്ടിഫിക്കറ്റ് ലഭിക്കാൻ എത്ര സമയമെടുക്കും?",
          answer: "ഇ-ഡിസ്ട്രിക്റ്റ് സർട്ടിഫിക്കറ്റുകൾക്ക് വില്ലേജ്, താലൂക്ക് പരിശോധന അനുസരിച്ച് സാധാരണ 3 മുതൽ 7 പ്രവൃത്തി ദിവസങ്ങൾ വരെ എടുക്കും.",
        },
        {
          id: "faq-4",
          question: "അപ്പോയിന്റ്മെന്റ് നിർബന്ധമാണോ?",
          answer: "പ്രവർത്തി സമയത്ത് നേരിട്ട് വരാവുന്നതാണ്; എന്നാൽ തിരക്കുള്ള സമയങ്ങളിൽ കാത്തിരിപ്പ് ഒഴിവാക്കാൻ അപ്പോയിന്റ്മെന്റ് സഹായിക്കും.",
        },
        {
          id: "faq-5",
          question: "സേവന നിരക്കുകൾ എത്രയാണ്?",
          answer: "സർക്കാർ അംഗീകൃത അക്ഷയ സേവന നിരക്കുകളും ബാധകമായ പോർട്ടൽ ഫീസുകളുമാണ് ഈടാക്കുന്നത്. അപേക്ഷിക്കുന്നതിന് മുമ്പ് തുക അറിയിക്കും.",
        },
        {
          id: "faq-6",
          question: "എന്റെ വിവരങ്ങൾ സുരക്ഷിതമാണോ?",
          answer: "അതെ. നിങ്ങളുടെ അപേക്ഷയ്ക്ക് വേണ്ടി മാത്രമാണ് രേഖകൾ സ്കാൻ ചെയ്യുന്നത്; മൂന്നാം കക്ഷികളുമായി പങ്കിടില്ല.",
        },
      ],
    },
    location: {
      badge: "ഞങ്ങളെ സന്ദർശിക്കൂ",
      heading: "സ്ഥലവും വിലാസവും",
      addressLabel: "വിലാസം",
      landmarkLabel: "സമീപ അടയാളം",
      phoneLabel: "ഫോൺ",
      whatsappLabel: "വാട്സാപ്പ്",
      emailLabel: "ഇമെയിൽ",
      hoursHeading: "പ്രവർത്തന സമയം",
      hoursRows: [
        { days: "തിങ്കൾ – ശനി", time: "9:00 AM – 5:00 PM" },
        { days: "ഞായർ", time: "അവധി" },
        { days: "പൊതു അവധികൾ", time: "അവധി" },
      ],
      directionsCta: "വഴി കാണുക",
      callCta: "വിളിക്കുക",
      whatsappCta: "വാട്സാപ്പ്",
      loadMapCta: "മാപ്പ് തുറക്കുക",
      mapPlaceholder: "മൊബൈൽ ഡാറ്റ ലാഭിക്കാൻ മാപ്പ് ആവശ്യമുള്ളപ്പോൾ മാത്രം തുറക്കുക",
    },
    ctaBanner: {
      heading: "സർക്കാർ സേവനങ്ങളിൽ സഹായം വേണോ?",
      subtext: "കൃത്യമായ രേഖകളുമായി വരാൻ സന്ദർശിക്കുന്നതിന് മുമ്പ് അപ്പോയിന്റ്മെന്റ് എടുക്കുകയോ വിളിക്കുകയോ ചെയ്യുക.",
      button: "അപ്പോയിന്റ്മെന്റ് എടുക്കുക",
    },
    footer: {
      description: "സർട്ടിഫിക്കറ്റുകൾ, ഐഡി പുതുക്കൽ, ബിൽ പേയ്മെന്റുകൾ, ക്ഷേമ സേവനങ്ങൾ എന്നിവ നൽകുന്ന അംഗീകൃത ഡിജിറ്റൽ സേവന കേന്ദ്രം.",
      quickLinksTitle: "വേഗത്തിലുള്ള ലിങ്കുകൾ",
      servicesLinksTitle: "പ്രധാന സേവനങ്ങൾ",
      contactTitle: "വിലാസവും സമയവും",
      privacyLink: "സ്വകാര്യതാ നയം",
      disclaimerLink: "നിരാകരണം",
      disclaimerText: "അപേക്ഷകളുടെ അന്തിമ അംഗീകാരം ബന്ധപ്പെട്ട സർക്കാർ വകുപ്പുകളുടെ തീരുമാനത്തിന് വിധേയമായിരിക്കും.",
      copyright: `© 2026 ${CENTRE_CONFIG.centreName} (${CENTRE_CONFIG.centreSubtitle}). എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.`,
    },
  },
};
