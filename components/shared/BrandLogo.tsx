"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/branding";

const sizes = {
  sm: { img: 32, text: "text-base", gap: "gap-2" },
  md: { img: 36, text: "text-lg", gap: "gap-2.5" },
  lg: { img: 44, text: "text-xl", gap: "gap-3" },
} as const;

type BrandLogoProps = {
  size?: keyof typeof sizes;
  variant?: "default" | "light" | "dark";
  showWordmark?: boolean;
  href?: string | null;
  className?: string;
};

export default function BrandLogo({
  size = "md",
  variant = "default",
  showWordmark = true,
  href = "/",
  className,
}: BrandLogoProps) {
  const s = sizes[size];

  const wordmark = (
    <span
      className={cn(
        "font-heading font-bold leading-tight",
        s.text,
        variant === "light" && "text-white",
        variant === "dark" && "text-[var(--color-deep-teal)]",
        variant === "default" && "text-[var(--color-deep-teal)]"
      )}
    >
      Your Relief{" "}
      <span
        className={cn(
          variant === "light" ? "text-[var(--color-pale-mint)]" : "text-[var(--color-soft-teal)]"
        )}
      >
        Physio
      </span>
    </span>
  );

  const content = (
    <>
      <Image
        src={BRAND.logo}
        alt={BRAND.logoAlt}
        width={s.img}
        height={s.img}
        className={cn(
          "rounded-full object-cover shrink-0 ring-2",
          variant === "light"
            ? "ring-white/25"
            : "ring-[var(--color-soft-teal)]/35 shadow-sm"
        )}
        priority={size === "lg"}
      />
      {showWordmark && wordmark}
    </>
  );

  const classes = cn("flex items-center", s.gap, className);

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return <div className={classes}>{content}</div>;
}

export function BrandWordmark({
  variant = "default",
  className,
}: {
  variant?: "default" | "light" | "dark";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "font-heading font-bold",
        variant === "light" && "text-white",
        variant === "dark" && "text-[var(--color-deep-teal)]",
        variant === "default" && "text-[var(--color-deep-teal)]",
        className
      )}
    >
      Your Relief{" "}
      <span
        className={cn(
          variant === "light" ? "text-[var(--color-pale-mint)]" : "text-[var(--color-soft-teal)]"
        )}
      >
        Physio
      </span>
    </span>
  );
}
