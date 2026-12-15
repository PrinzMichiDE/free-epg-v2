"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { MAX_M3U_BYTES } from "@/lib/m3u-access";

export default function M3uUploadPage() {
  const { t } = useI18n();
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const upload = async (body: Record<string, unknown>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/m3u/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.id) {
        setError(
          response.status === 413 ? t("m3u.upload.tooLarge") : t("m3u.upload.failed")
        );
        return;
      }

      router.push(`/m3u/${data.id}`);
    } catch {
      setError(t("m3u.upload.failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleFile = async (file: File) => {
    if (file.size > MAX_M3U_BYTES) {
      setError(t("m3u.upload.tooLarge"));
      return;
    }
    const content = await file.text();
    await upload({ content, name: file.name });
  };

  const handleUrl = async () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    await upload({ url: trimmed });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-4">{t("m3u.upload.title")}</h1>
      <p className="text-[var(--muted-foreground)] mb-8">{t("m3u.upload.description")}</p>

      <div
        className={`border-2 border-dashed rounded-xl p-8 sm:p-12 text-center mb-6 transition-colors ${
          dragging
            ? "border-[var(--primary)] bg-[var(--primary)]/5"
            : "border-[var(--border)]"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files[0];
          if (file) void handleFile(file);
        }}
      >
        <p className="mb-4 text-[var(--foreground)]">{t("m3u.upload.dropHint")}</p>
        <Button onClick={() => fileRef.current?.click()} disabled={loading}>
          {loading ? t("m3u.upload.processing") : t("m3u.upload.chooseFile")}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".m3u,.m3u8"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <label htmlFor="m3u-url" className="sr-only">
          {t("m3u.upload.urlLabel")}
        </label>
        <input
          id="m3u-url"
          type="url"
          placeholder={t("m3u.upload.urlPlaceholder")}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          className="flex-1 min-h-[2.75rem] px-4 py-3 rounded-sm border border-[var(--border)] bg-[var(--card)]"
        />
        <Button onClick={() => void handleUrl()} disabled={loading || !url.trim()}>
          {loading ? t("m3u.upload.processing") : t("m3u.upload.import")}
        </Button>
      </div>

      <div role="alert" className="mt-4 min-h-6">
        {error && <p className="text-sm text-[var(--destructive)]">{error}</p>}
      </div>
    </div>
  );
}
