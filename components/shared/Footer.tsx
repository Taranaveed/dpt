import Link from "next/link";
import BrandLogo from "@/components/shared/BrandLogo";
import { BRAND } from "@/lib/branding";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

const footerLinks = {
  Platform: [
    { label: "Find a Specialist", href: "/patient/consult" },
    { label: "Browse Library", href: "/patient/browse" },
    { label: "Home Physio Finder", href: "/patient/physio-finder" },
    { label: "AI Chatbots", href: "/patient/chat" },
    { label: "For Doctors", href: "/auth/register?role=doctor" },
  ],
  Specialties: [
    { label: "Neurology", href: "/patient/browse/neuro" },
    { label: "Musculoskeletal", href: "/patient/browse/msk" },
    { label: "Gynaecological", href: "/patient/browse/gynaec" },
    { label: "Paediatric", href: "/patient/browse/paeds" },
  ],
  Company: [
    { label: "About Us", href: "#" },
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Contact Us", href: "#" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-[var(--color-shadow-navy)] text-[var(--color-pale-mint)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <BrandLogo size="md" variant="light" href="/" className="mb-4" />
            <p className="text-sm leading-relaxed text-on-dark-muted max-w-xs">
              {BRAND.tagline} — {BRAND.description}
            </p>
            <div className="flex items-center gap-3 mt-6">
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow ${BRAND.name} on Instagram`}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[var(--color-soft-teal)] flex items-center justify-center transition-colors duration-200"
              >
                <InstagramIcon className="w-4 h-4 text-white" />
              </a>
              <span className="text-xs text-on-dark-subtle">@{BRAND.handle}</span>
            </div>
          </div>

          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h4 className="font-heading font-medium text-white text-sm uppercase tracking-wider mb-4">
                {section}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-on-dark-muted hover:text-[var(--color-soft-teal)] transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-on-dark-subtle">
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <p className="text-xs text-on-dark-subtle text-center max-w-xl">
            ⚠️ Medical Disclaimer: Content on this platform is for educational purposes only and does not
            constitute medical advice. Always consult a qualified physiotherapist before beginning any
            treatment.
          </p>
        </div>
      </div>
    </footer>
  );
}
