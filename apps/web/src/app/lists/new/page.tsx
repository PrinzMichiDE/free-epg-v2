"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { absoluteUrl, copyToClipboard } from "@/lib/clipboard";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface Channel {
  xmltvId: string;
  name: string;
  country: string;
}

interface SavedList {
  xmlUrl: string;
}

export default function ListBuilderPage() {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Channel[]>([]);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [selected, setSelected] = useState<Channel[]>([]);
  const [listUrl, setListUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const doSearch = async () => {
    setSearching(true);
    setSearchError(false);
    setSearched(true);
    try {
      const response = await fetch(`/api/channels?q=${encodeURIComponent(search.trim())}`);
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      setResults(Array.isArray(data?.channels) ? data.channels : []);
    } catch {
      setResults([]);
      setSearchError(true);
    } finally {
      setSearching(false);
    }
  };

  const addChannel = (channel: Channel) => {
    setSelected((current) =>
      current.some((item) => item.xmltvId === channel.xmltvId)
        ? current
        : [...current, channel]
    );
  };

  const removeChannel = (xmltvId: string) => {
    setSelected((current) => current.filter((item) => item.xmltvId !== xmltvId));
  };

  const save = async () => {
    if (selected.length === 0) return;
    setSaving(true);
    setSaveError(false);
    setListUrl("");
    setCopied(false);
    setCopyError(false);

    try {
      const response = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || t("listBuilder.defaultName"),
          channelIds: selected.map((item) => item.xmltvId),
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as SavedList;
      if (!data?.xmlUrl) throw new Error("missing xmlUrl");
      setListUrl(data.xmlUrl);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const copyUrl = async () => {
    setCopyError(false);
    if (await copyToClipboard(absoluteUrl(listUrl))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      setCopyError(true);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">{t("listBuilder.title")}</h1>

      <div className="mb-6">
        <label htmlFor="list-name" className="block text-sm font-medium mb-2">
          {t("listBuilder.nameLabel")}
        </label>
        <input
          id="list-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full max-w-md min-h-[2.75rem] px-4 py-3 rounded-sm border border-[var(--border)] bg-[var(--card)]"
          placeholder={t("listBuilder.defaultName")}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section aria-labelledby="list-search-heading">
          <h2 id="list-search-heading" className="sr-only">
            {t("listBuilder.searchLabel")}
          </h2>
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <label htmlFor="list-search" className="sr-only">
              {t("listBuilder.searchLabel")}
            </label>
            <input
              id="list-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void doSearch();
              }}
              placeholder={t("listBuilder.searchPlaceholder")}
              className="flex-1 min-h-[2.75rem] px-4 py-2 rounded-sm border border-[var(--border)] bg-[var(--card)]"
            />
            <Button onClick={() => void doSearch()} disabled={searching}>
              {searching ? t("listBuilder.searching") : t("listBuilder.searchButton")}
            </Button>
          </div>

          <div role="alert" className="min-h-6">
            {searchError && (
              <p className="text-sm text-[var(--destructive)]">
                {t("listBuilder.searchError")}
              </p>
            )}
          </div>

          <ul className="space-y-2 max-h-96 overflow-y-auto">
            {results.map((channel) => (
              <li key={channel.xmltvId}>
                <Button
                  variant="outline"
                  onClick={() => addChannel(channel)}
                  aria-label={t("listBuilder.addChannel", { name: channel.name })}
                  className="w-full justify-between gap-3 text-left normal-case"
                >
                  <span className="min-w-0 truncate">{channel.name}</span>
                  <span className="shrink-0 text-sm text-[var(--muted-foreground)]">
                    {channel.country}
                  </span>
                </Button>
              </li>
            ))}
            {searched && !searching && !searchError && results.length === 0 && (
              <li className="p-3 text-sm text-[var(--muted-foreground)]">
                {t("listBuilder.searchEmpty")}
              </li>
            )}
          </ul>
        </section>

        <section aria-labelledby="list-selected-heading">
          <h2 id="list-selected-heading" className="font-semibold mb-4">
            {t("listBuilder.selectedTitle", { count: selected.length })}
          </h2>
          <ul className="space-y-2 mb-4 max-h-64 overflow-y-auto">
            {selected.map((channel) => (
              <li
                key={channel.xmltvId}
                className="flex items-center justify-between gap-3 p-2 rounded-sm border border-[var(--border)] text-sm"
              >
                <span className="min-w-0 break-words">{channel.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeChannel(channel.xmltvId)}
                  aria-label={t("listBuilder.removeChannel", { name: channel.name })}
                >
                  ×
                </Button>
              </li>
            ))}
            {selected.length === 0 && (
              <li className="text-sm text-[var(--muted-foreground)]">
                {t("listBuilder.emptySelection")}
              </li>
            )}
          </ul>

          <Button onClick={() => void save()} disabled={saving || selected.length === 0}>
            {saving ? t("listBuilder.saving") : t("listBuilder.save")}
          </Button>

          <div role="alert" className="mt-4 min-h-6">
            {saveError && (
              <p className="text-sm text-[var(--destructive)]">
                {t("listBuilder.saveError")}
              </p>
            )}
          </div>

          {listUrl && (
            <div className="mt-4 p-4 rounded-sm bg-[var(--card)] border border-[var(--border)]">
              <p className="text-sm font-medium mb-2">{t("listBuilder.epgUrl")}</p>
              <div className="flex items-start gap-2">
                <code className="font-mono text-sm break-all min-w-0 flex-1">
                  {absoluteUrl(listUrl)}
                </code>
                <Button
                  size="sm"
                  onClick={() => void copyUrl()}
                  aria-label={t("common.copyUrl")}
                >
                  {copied ? (
                    <Check className="h-4 w-4" aria-hidden />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden />
                  )}
                </Button>
                <span className="sr-only" aria-live="polite">
                  {copied ? t("common.copied") : ""}
                </span>
              </div>
              <div role="alert" className="mt-2 min-h-6">
                {copyError && (
                  <p className="text-sm text-[var(--destructive)]">
                    {t("xmlUrl.copyFailed")}
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
