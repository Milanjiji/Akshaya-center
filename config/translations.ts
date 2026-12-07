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
        home: "[ML] Home",
        services: "[ML] Services",
        book: "[ML] Book Appointment",
        announcements: "[ML] Announcements",
        about: "[ML] About",
        contact: "[ML] Contact",
      },
      cta: "[ML] Book Appointment",
      languageToggle: "EN",
      openMenu: "[ML] Open navigation menu",
      closeMenu: "[ML] Close navigation menu",
    },
    mobileBar: {
      call: "[ML] Call",
      whatsapp: "[ML] WhatsApp",
      directions: "[ML] Directions",
    },
    hero: {
      badge: "[ML] Authorised Akshaya Centre",
      headingPrimary: "[ML] All your government services,",
      headingMuted: "[ML] in one trusted place.",
      subtext:
        "[ML] Certificates, Aadhaar & PAN help, utility bill payments and welfare applications handled clearly and quickly.",
      searchLabel: "[ML] Search for a service",
      searchPlaceholder: "[ML] Search a service, e.g. income certificate",
      noSearchResults: "[ML] No matching services found. Try another keyword.",
      bookCta: "[ML] Book Appointment",
      callCta: "[ML] Call Now",
      openNow: "[ML] Open now",
      closedNow: "[ML] Closed now",
      todayLabel: "[ML] Today",
      imageAltPrimary: "[ML] Citizens assisted at the service desk",
      imageAltSecondary: "[ML] Verified digital documentation support",
      imageAltTertiary: "[ML] Friendly staff at Akshaya Centre",
    },
    quickInfo: {
      hoursLabel: "[ML] Opening Hours",
      hoursValue: CENTRE_CONFIG.hoursDisplay,
      locationLabel: "[ML] Location",
      locationValue: CENTRE_CONFIG.location,
      phoneLabel: "[ML] Phone",
      phoneValue: CENTRE_CONFIG.phone,
      privacyLabel: "[ML] Data Safety",
      privacyValue: "[ML] Documents handled securely",
    },
    services: {
      badge: "[ML] Services",
      heading: "[ML] Popular services",
      subtext:
        "[ML] Check required documents and visit with everything ready.",
      categories: [
        { id: "all", label: "[ML] All" },
        { id: "certificates", label: "[ML] Certificates" },
        { id: "aadhaar-pan", label: "[ML] Aadhaar & PAN" },
        { id: "bills", label: "[ML] Bill Payments" },
        { id: "welfare", label: "[ML] Welfare & Pension" },
        { id: "education", label: "[ML] Education & Scholarships" },
        { id: "other", label: "[ML] Other" },
      ],
      documentsLabel: (count) => `[ML] Documents: ${count} needed`,
      viewService: "[ML] View details",
      viewAll: "[ML] View all services",
      items: [
        {
          id: "income-certificate",
          category: "certificates",
          title: "[ML] Income Certificate",
          description: "[ML] e-District application for scholarships, welfare and official use.",
          documentsCount: 4,
          fee: "[ML] Govt + Service Fee",
          href: "#checklist",
        },
        {
          id: "caste-certificate",
          category: "certificates",
          title: "[ML] Caste Certificate",
          description: "[ML] Community and caste verification through village & taluk offices.",
          documentsCount: 4,
          fee: "[ML] Govt + Service Fee",
          href: "#checklist",
        },
        {
          id: "nativity-certificate",
          category: "certificates",
          title: "[ML] Nativity Certificate",
          description: "[ML] Proof of birth and permanent residence in Kerala.",
          documentsCount: 3,
          fee: "[ML] Govt + Service Fee",
          href: "#checklist",
        },
        {
          id: "aadhaar-update",
          category: "aadhaar-pan",
          title: "[ML] Aadhaar Update",
          description: "[ML] Address, mobile number linkage and demographic correction help.",
          documentsCount: 2,
          fee: "[ML] UIDAI Fee",
          href: "#checklist",
        },
        {
          id: "pan-card",
          category: "aadhaar-pan",
          title: "[ML] PAN Card",
          description: "[ML] New PAN application, correction or Aadhaar-PAN linking.",
          documentsCount: 3,
          fee: "[ML] Standard Fee",
          href: "#checklist",
        },
        {
          id: "kseb-bill",
          category: "bills",
          title: "[ML] KSEB Bill Payment",
          description: "[ML] Instant electricity bill payment with printed receipt.",
          documentsCount: 1,
          fee: "[ML] Bill + Service Fee",
          href: "#checklist",
        },
        {
          id: "scholarship-application",
          category: "education",
          title: "[ML] Scholarship Application",
          description: "[ML] State and central student scholarship form filing and renewal.",
          documentsCount: 5,
          fee: "[ML] Service Fee",
          href: "#checklist",
        },
        {
          id: "pension-application",
          category: "welfare",
          title: "[ML] Pension Application",
          description: "[ML] Social security, elderly and welfare pension registration.",
          documentsCount: 4,
          fee: "[ML] Service Fee",
          href: "#checklist",
        },
      ],
    },
    howItWorks: {
      badge: "[ML] Process",
      heading: "[ML] How it works",
      steps: [
        {
          label: "[ML] Find your service",
          description: "[ML] Search or browse the service you need.",
        },
        {
          label: "[ML] Check the documents list",
          description: "[ML] Verify the originals and copies to bring.",
        },
        {
          label: "[ML] Book a slot or walk in",
          description: "[ML] Reserve a time or visit during working hours.",
        },
        {
          label: "[ML] Get it done and track status",
          description: "[ML] Receive your acknowledgement and track online.",
        },
      ],
    },
    checklist: {
      badge: "[ML] Document Checklist",
      headingPrimary: "[ML] Know what to bring",
      headingMuted: "[ML] before you come",
      subtext:
        "[ML] Save an extra trip by checking the exact documents needed for common applications.",
      items: [
        {
          id: "chk-income",
          title: "[ML] Income Certificate",
          documents: [
            "[ML] Aadhaar Card of applicant",
            "[ML] Ration Card (all pages)",
            "[ML] Salary / income declaration or employer certificate",
            "[ML] Recent land tax receipt (if applicable)",
          ],
          downloadLabel: "[ML] Download checklist",
          downloadHref: "#contact",
        },
        {
          id: "chk-aadhaar",
          title: "[ML] Aadhaar Address Update",
          documents: [
            "[ML] Original Aadhaar Card",
            "[ML] Valid Proof of Address (Ration Card / Voter ID / Passport / Bank Passbook)",
          ],
          downloadLabel: "[ML] Download checklist",
          downloadHref: "#contact",
        },
        {
          id: "chk-pan",
          title: "[ML] New PAN Card Application",
          documents: [
            "[ML] Aadhaar Card with linked mobile number",
            "[ML] 2 recent passport-size photographs",
            "[ML] Date of birth proof (SSLC / Birth Certificate)",
          ],
          downloadLabel: "[ML] Download checklist",
          downloadHref: "#contact",
        },
        {
          id: "chk-scholarship",
          title: "[ML] Scholarship Application",
          documents: [
            "[ML] Student Aadhaar Card & Bank Passbook",
            "[ML] Previous year mark list",
            "[ML] Income & Caste Certificate",
            "[ML] Bonafide certificate from institution",
          ],
          downloadLabel: "[ML] Download checklist",
          downloadHref: "#contact",
        },
      ],
    },
    whyUs: {
      badge: "[ML] Why Choose Us",
      headingPrimary: "[ML] Dependable service,",
      headingMuted: "[ML] built for everyone",
      features: [
        {
          id: "staff",
          title: "[ML] Trained & certified staff",
          description: "[ML] Experienced operators who guide elders and first-time applicants patiently.",
        },
        {
          id: "charges",
          title: "[ML] Transparent charges",
          description: "[ML] Clear government and Akshaya service fees explained before applying.",
        },
        {
          id: "speed",
          title: "[ML] Quick processing",
          description: "[ML] Careful document verification to reduce rejections and repeat visits.",
        },
        {
          id: "privacy",
          title: "[ML] Data privacy",
          description: "[ML] Your certificates, IDs and personal records are never shared or stored unnecessarily.",
        },
      ],
      stats: [
        {
          value: `${CENTRE_CONFIG.stats.years}+`,
          title: "[ML] Years serving",
          description: "[ML] Trusted neighbourhood digital assistance.",
        },
        {
          value: `${CENTRE_CONFIG.stats.customers}+`,
          title: "[ML] People helped",
          description: "[ML] Citizens assisted across certificates and bills.",
        },
        {
          value: `${CENTRE_CONFIG.stats.services}+`,
          title: "[ML] Services",
          description: "[ML] State, central and utility services under one roof.",
        },
      ],
    },
    announcements: {
      badge: "[ML] Announcements",
      heading: "[ML] Latest updates",
      readMore: "[ML] Read more",
      viewAll: "[ML] View all announcements",
      items: [
        {
          id: "ann-1",
          date: "15 Dec 2026",
          categoryLabel: "[ML] Deadline",
          categoryVariant: "warning",
          title: "[ML] Scholarship renewal window closing soon",
          excerpt: "[ML] Bring your latest mark list and bank passbook copy before the portal deadline.",
          href: "#contact",
        },
        {
          id: "ann-2",
          date: "08 Dec 2026",
          categoryLabel: "[ML] New Scheme",
          categoryVariant: "info",
          title: "[ML] Welfare pension e-KYC verification open",
          excerpt: "[ML] Biometric and Aadhaar verification available during all working hours.",
          href: "#contact",
        },
        {
          id: "ann-3",
          date: "01 Dec 2026",
          categoryLabel: "[ML] Holiday",
          categoryVariant: "error",
          title: "[ML] Public holiday notice for upcoming festival",
          excerpt: "[ML] Centre remains closed on the notified state holiday; normal hours resume next day.",
          href: "#contact",
        },
      ],
    },
    track: {
      badge: "[ML] Track Status",
      heading: "[ML] Track your application",
      note: "[ML] Status is checked on official government portals.",
      openPortal: "[ML] Open portal",
      portals: [
        {
          id: "edistrict",
          name: "e-District Kerala",
          description: "[ML] Income, Caste, Nativity and revenue certificates",
          href: "https://edistrict.kerala.gov.in/",
        },
        {
          id: "uidai",
          name: "UIDAI (Aadhaar)",
          description: "[ML] Check Aadhaar update or enrolment status",
          href: "https://myaadhaar.uidai.gov.in/",
        },
        {
          id: "nsp",
          name: "National Scholarship Portal",
          description: "[ML] Track central & state scholarship status",
          href: "https://scholarships.gov.in/",
        },
        {
          id: "kseb",
          name: "KSEB",
          description: "[ML] View electricity bills and payment receipts",
          href: "https://wss.kseb.in/",
        },
      ],
    },
    testimonials: {
      badge: "[ML] Reviews",
      heading: "[ML] What citizens say",
      ratingCaption: `[ML] Rated ${CENTRE_CONFIG.stats.rating} on Google`,
      googleLinkLabel: "[ML] Read reviews on Google",
      items: [
        {
          id: "rev-1",
          quote: "[ML] Very helpful staff. They checked my documents first and completed my income certificate in minutes.",
          author: "Rajan Nair",
          role: "[ML] Local Resident",
          rating: 5,
        },
        {
          id: "rev-2",
          quote: "[ML] Clean centre and clear fee details. My parents were assisted patiently with their pension KYC.",
          author: "Meera Krishnan",
          role: "[ML] Citizen",
          rating: 5,
        },
        {
          id: "rev-3",
          quote: "[ML] Quick PAN correction and scholarship upload without any confusion.",
          author: "Arjun Das",
          role: "[ML] Student",
          rating: 5,
        },
      ],
    },
    faq: {
      badge: "[ML] FAQ",
      heading: "[ML] Frequently asked questions",
      items: [
        {
          id: "faq-1",
          question: "[ML] What documents do I need for an income certificate?",
          answer: "[ML] Please bring your Aadhaar Card, Ration Card, and proof of family income or salary declaration.",
        },
        {
          id: "faq-2",
          question: "[ML] Can someone apply on my behalf?",
          answer: "[ML] Yes, for most certificate applications an immediate family member can apply with all original documents.",
        },
        {
          id: "faq-3",
          question: "[ML] How long does a certificate take?",
          answer: "[ML] Most e-District certificates take 3 to 7 working days depending on village and taluk office verification.",
        },
        {
          id: "faq-4",
          question: "[ML] Do I need an appointment?",
          answer: "[ML] Walk-ins are welcome during working hours, and booking an appointment helps reduce waiting time.",
        },
        {
          id: "faq-5",
          question: "[ML] What are your charges?",
          answer: "[ML] We follow government-approved Akshaya service rates plus applicable statutory portal fees.",
        },
        {
          id: "faq-6",
          question: "[ML] Is my data safe?",
          answer: "[ML] Yes. Documents are scanned only for your active application and are never shared with third parties.",
        },
      ],
    },
    location: {
      badge: "[ML] Visit Us",
      heading: "[ML] Location & Contact",
      addressLabel: "[ML] Address",
      landmarkLabel: "[ML] Nearby Landmark",
      phoneLabel: "[ML] Phone",
      whatsappLabel: "[ML] WhatsApp",
      emailLabel: "[ML] Email",
      hoursHeading: "[ML] Opening Hours",
      hoursRows: [
        { days: "[ML] Monday – Saturday", time: CENTRE_CONFIG.hoursDisplay },
        { days: "[ML] Sunday", time: "[ML] Closed" },
        { days: "[ML] Public Holidays", time: "[ML] Closed" },
      ],
      directionsCta: "[ML] Get Directions",
      callCta: "[ML] Call",
      whatsappCta: "[ML] WhatsApp",
      loadMapCta: "[ML] Load map",
      mapPlaceholder: "[ML] Tap below to load interactive map (saves mobile data)",
    },
    ctaBanner: {
      heading: "[ML] Need help with a government service?",
      subtext: "[ML] Book an appointment or call us before you visit so you bring the right documents.",
      button: "[ML] Book Appointment",
    },
    footer: {
      description: "[ML] Authorised digital citizen service centre offering certificates, ID updates, bill payments and welfare support.",
      quickLinksTitle: "[ML] Quick Links",
      servicesLinksTitle: "[ML] Popular Services",
      contactTitle: "[ML] Contact & Hours",
      privacyLink: "[ML] Privacy Policy",
      disclaimerLink: "[ML] Disclaimer",
      disclaimerText: "[ML] Final approval of applications rests with the respective government departments.",
      copyright: `© 2026 ${CENTRE_CONFIG.centreName}. [ML] All rights reserved.`,
    },
  },
};
