/**
 * Single source of truth for Akshaya Centre-specific configuration & placeholders.
 * Replace {{PLACEHOLDER}} values with actual centre details before launch.
 */

export interface OpeningScheduleDay {
  dayIndex: number; // 0 = Sunday, 1 = Monday ... 6 = Saturday
  open: string;     // "HH:MM" 24h
  close: string;    // "HH:MM" 24h
  isClosed?: boolean;
}

export const CENTRE_CONFIG = {
  centreName: "Akshaya Center",
  centreSubtitle: "Nallumukk",
  location: "Nallumukk",
  address: "{{ADDRESS}}",
  landmark: "{{LANDMARK}}",
  phone: "{{PHONE}}",
  phoneHref: "tel:{{PHONE}}",
  whatsapp: "{{WHATSAPP}}",
  whatsappHref: "https://wa.me/{{WHATSAPP}}",
  email: "{{EMAIL}}",
  emailHref: "mailto:{{EMAIL}}",
  mapUrl: "{{MAP_URL}}",
  mapEmbedUrl: "https://maps.google.com/maps?q=Kerala&t=&z=13&ie=UTF8&iwloc=&output=embed",
  hoursDisplay: "Mon–Sat, 9:00 AM – 5:00 PM",
  stats: {
    years: "5",
    customers: "5,000",
    services: "100",
    rating: "{{RATING}}",
  },
  googleReviewsUrl: "https://www.google.com/maps",
  upiId: "",
  upiPayeeName: "Akshaya Center",
  /**
   * Used to compute live Open / Closed status.
   * Mon–Sat 09:00–17:00, Sunday closed.
   */
  schedule: [
    { dayIndex: 0, open: "00:00", close: "00:00", isClosed: true },
    { dayIndex: 1, open: "09:00", close: "17:00" },
    { dayIndex: 2, open: "09:00", close: "17:00" },
    { dayIndex: 3, open: "09:00", close: "17:00" },
    { dayIndex: 4, open: "09:00", close: "17:00" },
    { dayIndex: 5, open: "09:00", close: "17:00" },
    { dayIndex: 6, open: "09:00", close: "17:00" },
  ] as OpeningScheduleDay[],
} as const;

export function getCentreOpenStatus(now: Date): {
  isOpen: boolean;
  todayHours: string;
} {
  const day = now.getDay();
  const entry = CENTRE_CONFIG.schedule.find((s) => s.dayIndex === day);
  if (!entry || entry.isClosed) {
    return { isOpen: false, todayHours: CENTRE_CONFIG.hoursDisplay };
  }

  const [openH, openM] = entry.open.split(":").map(Number);
  const [closeH, closeM] = entry.close.split(":").map(Number);
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const openMins = openH * 60 + openM;
  const closeMins = closeH * 60 + closeM;

  return {
    isOpen: currentMins >= openMins && currentMins < closeMins,
    todayHours: CENTRE_CONFIG.hoursDisplay,
  };
}
