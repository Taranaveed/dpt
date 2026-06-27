import Image from "next/image";
import BrandLogo from "@/components/shared/BrandLogo";
import { AUTH_BRAND_CONTENT, type AuthBrandVariant } from "@/lib/branding";

export default function AuthBrandPanel({ variant }: { variant: AuthBrandVariant }) {
  const content = AUTH_BRAND_CONTENT[variant];

  return (
    <>
      {/* Desktop brand panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[var(--color-deep-teal)] flex-col justify-between p-10 xl:p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-[var(--color-soft-teal)]/20 translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[var(--color-soft-teal)]/10 -translate-x-1/2 translate-y-1/2" />

        <BrandLogo size="md" variant="light" href={null} className="relative" />

        <div className="relative flex-1 flex flex-col justify-center py-8">
          <div className="rounded-2xl bg-white/95 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
            <Image
              src={content.image}
              alt={content.imageAlt}
              width={640}
              height={480}
              priority
              className="w-full h-auto object-contain"
            />
          </div>
        </div>

        <div className="relative">
          <h2 className="font-heading font-bold text-white text-3xl xl:text-4xl mb-3">
            {content.title}
          </h2>
          <p className="text-on-dark-muted text-base leading-relaxed max-w-md">
            {content.description}
          </p>
          {content.bullets.length > 0 && (
            <div className="mt-6 space-y-2.5">
              {content.bullets.map((item) => (
                <div key={item} className="flex items-center gap-2 text-on-dark text-sm">
                  <div className="w-4 h-4 rounded-full bg-[var(--color-soft-teal)] flex items-center justify-center shrink-0">
                    <svg
                      className="w-2.5 h-2.5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  {item}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile brand banner */}
      <div className="lg:hidden w-full bg-[var(--color-deep-teal)] px-6 pt-8 pb-6">
        <BrandLogo size="sm" variant="light" href={null} className="mb-5" />
        <div className="rounded-xl bg-white/95 p-3 shadow-lg max-w-sm mx-auto">
          <Image
            src={content.image}
            alt={content.imageAlt}
            width={400}
            height={280}
            priority
            className="w-full h-auto object-contain"
          />
        </div>
      </div>
    </>
  );
}
