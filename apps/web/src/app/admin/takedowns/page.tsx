"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { LoadError } from "@/components/ui/LoadError";
import { formatJobTimestamp } from "@/lib/admin-jobs";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import { safeExternalHref } from "@/lib/url-display";

interface TakedownRequest {
  id: number;
  requesterName: string | null;
  requesterEmail: string;
  requesterOrg: string | null;
  requestType: string;
  targetUrl: string | null;
  targetContent: string | null;
  description: string;
  signature: string | null;
  status: string;
  actionTaken: string | null;
  resolvedBy: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

const columns: MessageKey[] = [
  "admin.takedowns.id",
  "admin.takedowns.date",
  "admin.takedowns.requester",
  "admin.takedowns.type",
  "admin.takedowns.status",
  "admin.takedowns.actions",
];

const statusKeys: Record<string, MessageKey> = {
  pending: "admin.takedowns.pending",
  in_review: "admin.takedowns.inReview",
  resolved: "admin.takedowns.resolved",
  rejected: "admin.takedowns.rejected",
};

export default function AdminTakedownsPage() {
  const { data: session, status: sessionStatus } = useSession();
  const { t, locale } = useI18n();
  const [requests, setRequests] = useState<TakedownRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState<TakedownRequest | null>(null);
  const [actionTaken, setActionTaken] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const load = useCallback(async () => {
    if (!session) return;

    setLoading(true);
    setLoadError(false);
    try {
      const response = await fetch("/api/admin/takedowns");
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      setRequests(Array.isArray(data?.requests) ? data.requests : []);
    } catch {
      setRequests([]);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) dialog.showModal();
    else if (!selected && dialog.open) dialog.close();
    if (!selected) triggerRef.current?.focus();
  }, [selected]);

  const closeDialog = useCallback(() => {
    setSelected(null);
    setActionTaken("");
    setSaveError(false);
  }, []);

  const updateStatus = async (id: number, nextStatus: string) => {
    setSaving(true);
    setSaveError(false);
    try {
      const response = await fetch("/api/admin/takedowns", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus, actionTaken }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setRequests((current) =>
        current.map((request) =>
          request.id === id
            ? {
                ...request,
                status: nextStatus,
                actionTaken,
                resolvedAt: new Date().toISOString(),
              }
            : request
        )
      );
      closeDialog();
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  if (sessionStatus === "loading") {
    return <div className="p-12">{t("admin.takedowns.loading")}</div>;
  }
  if (!session) {
    return <div className="p-12">{t("admin.takedowns.unauthorized")}</div>;
  }

  const targetUrl = selected ? safeExternalHref(selected.targetUrl) : undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">{t("admin.takedowns.title")}</h1>

      {loadError ? (
        <LoadError message={t("admin.takedowns.loadError")} onRetry={() => void load()} />
      ) : (
        <div className="overflow-x-auto" aria-busy={loading}>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {columns.map((key) => (
                  <th key={key} scope="col" className="text-left p-2">
                    {t(key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => {
                const statusKey = statusKeys[request.status];
                return (
                  <tr
                    key={request.id}
                    className="border-b border-[var(--border)] hover:bg-[var(--card)]"
                  >
                    <td className="p-2">{request.id}</td>
                    <td className="p-2">
                      {formatJobTimestamp(request.createdAt, locale)}
                    </td>
                    <td className="p-2">
                      {request.requesterOrg ||
                        request.requesterName ||
                        request.requesterEmail}
                    </td>
                    <td className="p-2">{request.requestType}</td>
                    <td className="p-2">
                      <span className="px-2 py-1 rounded-sm bg-[var(--surface-muted)]">
                        {statusKey ? t(statusKey) : request.status}
                      </span>
                    </td>
                    <td className="p-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(event) => {
                          triggerRef.current = event.currentTarget;
                          setSelected(request);
                        }}
                        aria-label={t("admin.takedowns.detailsFor", { id: request.id })}
                      >
                        {t("admin.takedowns.details")}
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {!loading && requests.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="p-3 text-[var(--muted-foreground)]">
                    {t("admin.takedowns.empty")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {loading && (
            <p role="status" className="p-3 text-sm text-[var(--muted-foreground)]">
              {t("admin.takedowns.loading")}
            </p>
          )}
        </div>
      )}

      <dialog
        ref={dialogRef}
        onClose={closeDialog}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
        aria-labelledby="takedown-detail-title"
        className="admin-dialog rounded-sm border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6"
      >
        {selected && (
          <>
            <h2 id="takedown-detail-title" className="text-xl font-bold mb-4">
              {t("admin.takedowns.detailTitle", { id: selected.id })}
            </h2>
            <div className="space-y-3 text-sm break-words">
              <p>
                <strong>{t("admin.takedowns.email")}:</strong>{" "}
                {selected.requesterEmail}
              </p>
              {selected.requesterName && (
                <p>
                  <strong>{t("admin.takedowns.name")}:</strong>{" "}
                  {selected.requesterName}
                </p>
              )}
              {selected.requesterOrg && (
                <p>
                  <strong>{t("admin.takedowns.org")}:</strong>{" "}
                  {selected.requesterOrg}
                </p>
              )}
              <p>
                <strong>{t("admin.takedowns.type")}:</strong>{" "}
                {selected.requestType}
              </p>
              {selected.targetUrl && (
                <p>
                  <strong>{t("admin.takedowns.targetUrl")}:</strong>{" "}
                  {targetUrl ? (
                    <a
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--accent)] underline break-all"
                    >
                      {selected.targetUrl}
                    </a>
                  ) : (
                    <span className="break-all">{selected.targetUrl}</span>
                  )}
                </p>
              )}
              <p>
                <strong>{t("admin.takedowns.description")}:</strong>
                <br />
                {selected.description}
              </p>
              {selected.signature && (
                <p>
                  <strong>{t("admin.takedowns.signature")}:</strong>{" "}
                  {selected.signature}
                </p>
              )}
            </div>

            <div className="mt-6">
              <label htmlFor="takedown-action" className="block text-sm font-medium mb-1">
                {t("admin.takedowns.action")}
              </label>
              <textarea
                id="takedown-action"
                value={actionTaken}
                onChange={(event) => setActionTaken(event.target.value)}
                className="w-full px-3 py-2 border border-[var(--border)] rounded-sm bg-[var(--card)]"
                rows={3}
              />
            </div>

            {saveError && (
              <p role="alert" className="mt-3 text-sm text-[var(--destructive)]">
                {t("admin.takedowns.saveError")}
              </p>
            )}

            <div className="flex flex-wrap gap-2 mt-4">
              <Button
                variant="outline"
                disabled={saving}
                onClick={() => void updateStatus(selected.id, "in_review")}
              >
                {t("admin.takedowns.inReview")}
              </Button>
              <Button
                disabled={saving}
                onClick={() => void updateStatus(selected.id, "resolved")}
              >
                {t("admin.takedowns.resolved")}
              </Button>
              <Button
                disabled={saving}
                onClick={() => void updateStatus(selected.id, "rejected")}
              >
                {t("admin.takedowns.rejected")}
              </Button>
              <Button variant="ghost" onClick={closeDialog}>
                {t("common.close")}
              </Button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
