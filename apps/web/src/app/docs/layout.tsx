"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/I18nProvider";

const sections = [
  { href: "/docs", key: "docs.overview" },
  { href: "/docs/xmltv", key: "docs.xmltvFormat" },
  { href: "/docs/m3u", key: "docs.m3uTitle" },
  { href: "/docs/kodi", key: "docs.kodiIntegration" },
  { href: "/docs/dispatcharr", key: "docs.dispatcharr" },
  { href: "/docs/emby", key: "docs.embyJellyfin" },
  { href: "/docs/enigma2", key: "docs.enigma2Rytec" },
  { href: "/docs/api", key: "docs.apiReference" },
] as const;

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = useI18n();

  return (
    <div className="page-shell py-10 sm:py-14 flex flex-col lg:flex-row gap-10 lg:gap-14">
      <aside className="lg:w-56 shrink-0">
        <p className="text-xs font-semibold tracking-wider text-[var(--muted-foreground)] mb-4">
          {t("docs.navigation")}
        </p>
        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0" aria-label={t("docs.navigation")}>
          {sections.map((section) => (
            <DocsNavLink key={section.href} href={section.href}>
              {t(section.key)}
            </DocsNavLink>
          ))}
        </nav>
      </aside>
      <div className="flex-1 min-w-0 prose-docs">{children}</div>
    </div>
  );
}

function DocsNavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = pathname === href;

  return (
    <Link
      href={href}
      className={cn(
        "whitespace-nowrap lg:whitespace-normal px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
        active
          ? "bg-[var(--surface-muted)] text-[var(--foreground)]"
          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
      )}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </Link>
  );
}
