import Link from "next/link";
import type { ReactNode } from "react";

const VARIANTS = {
  primary: "bg-ink text-paper hover:bg-accent-ink border border-transparent",
  secondary:
    "border border-line-strong text-ink hover:border-ink bg-transparent",
} as const;

export function ButtonLink({
  href,
  children,
  variant = "primary",
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
  external?: boolean;
}) {
  const className = `inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${VARIANTS[variant]}`;
  if (external || href.startsWith("mailto:")) {
    return (
      <a
        href={href}
        className={className}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
