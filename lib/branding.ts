/** Your Relief Physio — brand assets & copy (aligned with @your_reliefphysio on Instagram) */

export const BRAND = {
  name: "Your Relief Physio",
  shortName: "YRP",
  handle: "your_reliefphysio",
  tagline: "Your Recovery Partner",
  description:
    "Expert physiotherapy, wherever you are. Culturally sensitive, clinically grounded, digitally accessible.",
  instagramUrl: "https://www.instagram.com/your_reliefphysio/",
  logo: "/branding/yrp-logo.jpg",
  logoAlt: "Your Relief Physio logo",
} as const;

export const BRANDING_IMAGES = {
  logo: BRAND.logo,
  sessionTeal: "/branding/physio-session-teal.png",
  sessionGreen: "/branding/physio-session-green.png",
} as const;

export const AUTH_BRAND_CONTENT = {
  register: {
    image: BRANDING_IMAGES.sessionTeal,
    imageAlt: "Physiotherapist assisting a patient with leg rehabilitation",
    title: "Start your recovery journey.",
    description:
      "Join Your Relief Physio — connect with verified physiotherapists or grow your practice with evidence-based care.",
    bullets: [
      "Free protocol library & AI exercise guidance",
      "Secure online and home-visit consultations",
      "Verified practitioners only",
      "Flexible booking across Pakistan",
    ],
  },
  login: {
    image: BRANDING_IMAGES.sessionGreen,
    imageAlt: "Physiotherapist performing a guided leg stretch with a patient",
    title: "Welcome back.",
    description:
      "Your recovery journey continues here. Access appointments, protocols, and your care team on Your Relief Physio.",
    bullets: [] as string[],
  },
  forgot: {
    image: BRANDING_IMAGES.sessionGreen,
    imageAlt: "Physiotherapist helping a patient during treatment",
    title: "We’ll help you get back in.",
    description:
      "Reset your password and return to your appointments and personalised care on Your Relief Physio.",
    bullets: [] as string[],
  },
} as const;

export type AuthBrandVariant = keyof typeof AUTH_BRAND_CONTENT;
