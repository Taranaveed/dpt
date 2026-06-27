/** Pakistan-first defaults for Your Relief Physio */

export const DEFAULT_COUNTRY = "Pakistan";
export const DEFAULT_CURRENCY = "PKR";
export const DATE_LOCALE = "en-PK";

export const CURRENCIES = ["PKR", "USD", "GBP", "EUR"] as const;

export const REGISTRATION_NUMBER = {
  label: "PMDC / Council Registration Number",
  placeholder: "e.g. 12345-P",
  help: "Your Pakistan Medical & Dental Council (PMDC) or provincial physiotherapy council registration number.",
} as const;

export const FEE_FILTER = {
  min: 1000,
  max: 15000,
  step: 500,
  defaultMax: 10000,
} as const;

export const PAKISTAN_CITIES = [
  "Karachi",
  "Lahore",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
] as const;
