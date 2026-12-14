"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { mode, setMode } = useTheme();
  const { t } = useI18n();

  const cycleNext = () => {
    if (mode === "light") setMode("dark");
    else if (mode === "dark") setMode("system");
    else setMode("light");
  };

  const label = `${t("common.theme")}: ${themeLabel(mode, t)}`;

  return (
    <button
      type="button"
      onClick={cycleNext}
      className={cn(
        "inline-flex items-center justify-center h-11 min-w-[2.75rem] px-2",
        "rounded-sm border border-transparent text-[var(--muted-foreground)]",
        "hover:text-[var(--foreground)] hover:bg-[var(--surface-muted)]",
        "transition-colors duration-150 cursor-pointer",
        "xl:px-3",
        className
      )}
      aria-label={label}
      title={label}
    >
      {mode === "light" && <Sun className="h-4 w-4" aria-hidden />}
      {mode === "dark" && <Moon className="h-4 w-4" aria-hidden />}
      {mode === "system" && <Monitor className="h-4 w-4" aria-hidden />}
    </button>
  );
}

function themeLabel(mode: string, t: (key: "theme.light" | "theme.dark" | "theme.system") => string): string {
  if (mode === "light") return t("theme.light");
  if (mode === "dark") return t("theme.dark");
  return t("theme.system");
}
