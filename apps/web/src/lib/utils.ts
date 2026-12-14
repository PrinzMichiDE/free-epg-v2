import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number, locale = "de-DE"): string {
  return new Intl.NumberFormat(locale).format(n);
}

export function formatDate(d: Date | string | null, locale = "de-DE"): string {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export const BASE_URL =
  process.env.NEXTAUTH_URL ?? "https://free-epg.de";

export function xmlUrl(country: string): string {
  return `${BASE_URL}/api/epg/${country.toLowerCase()}.xml`;
}

export function xmlGzipUrl(country: string): string {
  return `${BASE_URL}/api/epg/${country.toLowerCase()}.xml.gz`;
}

export function rytecXmlUrl(country: string): string {
  return `${BASE_URL}/api/epg/rytec/${country.toLowerCase()}.xml`;
}

export function rytecGzipUrl(country: string): string {
  return `${BASE_URL}/api/epg/rytec/${country.toLowerCase()}.xml.gz`;
}

export function countryEpgPaths(country: string) {
  const cc = country.toLowerCase();
  return {
    xmlUrl: `/api/epg/${cc}.xml`,
    xmlGzipUrl: `/api/epg/${cc}.xml.gz`,
    rytecUrl: `/api/epg/rytec/${cc}.xml`,
    rytecGzipUrl: `/api/epg/rytec/${cc}.xml.gz`,
  };
}
