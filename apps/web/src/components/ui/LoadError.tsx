"use client";

import { Button } from "./Button";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface LoadErrorProps {
  message: string;
  onRetry: () => void;
}

export function LoadError({ message, onRetry }: LoadErrorProps) {
  const { t } = useI18n();

  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6"
    >
      <p className="text-sm text-[var(--muted-foreground)]">{message}</p>
      <Button variant="outline" onClick={onRetry}>
        {t("common.retry")}
      </Button>
    </div>
  );
}
