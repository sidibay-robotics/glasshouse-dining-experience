import { site } from "./site";

// Restaurant details an administrator can change in the dashboard. Anything left empty
// falls back to the built-in demonstration values in site.ts.
export type Hours = { days: string; time: string };

export type PublicOverrides = {
  name?: string;
  email?: string;
  phone?: string;
  address?: string[];
  hours?: Hours[];
  deliveryInfo?: string;
  collectionInfo?: string;
};

export type SiteInfo = Omit<typeof site, "name" | "description" | "email" | "phone" | "address" | "hours"> & {
  name: string;
  description: string;
  email: string;
  phone: string;
  address: readonly string[];
  hours: readonly Hours[];
  deliveryInfo: string | null;
  collectionInfo: string | null;
  /** True once the restaurant has entered its own address (the demonstration map no longer applies). */
  customAddress: boolean;
};

export function mergeSite(o: PublicOverrides | null | undefined): SiteInfo {
  const name = o?.name ?? site.name;
  return {
    ...site,
    name,
    description: site.description.replaceAll(site.name, name),
    email: o?.email ?? site.email,
    phone: o?.phone ?? site.phone,
    address: o?.address ?? site.address,
    hours: o?.hours ?? site.hours,
    deliveryInfo: o?.deliveryInfo ?? null,
    collectionInfo: o?.collectionInfo ?? null,
    customAddress: Boolean(o?.address),
  };
}

/** For a route's head(): the restaurant details the root route loaded, from that route's matches. */
export function siteFromMatches(matches: ReadonlyArray<{ routeId: string; loaderData?: unknown }>): SiteInfo {
  const root = matches.find((m) => m.routeId === "__root__");
  return mergeSite(root?.loaderData as PublicOverrides | undefined);
}

export type SettingsRow = {
  name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  address_lines: string[] | null;
  hours: unknown;
  delivery_info: string | null;
  collection_info: string | null;
};

export function parseHours(value: unknown): Hours[] {
  if (!Array.isArray(value)) return [];
  const out: Hours[] = [];
  for (const row of value) {
    if (row && typeof row === "object") {
      const r = row as Record<string, unknown>;
      const days = typeof r["days"] === "string" ? r["days"].trim() : "";
      const time = typeof r["time"] === "string" ? r["time"].trim() : "";
      if (days && time) out.push({ days, time });
    }
  }
  return out;
}

export function overridesFromRow(row: SettingsRow | null | undefined): PublicOverrides {
  const out: PublicOverrides = {};
  if (!row) return out;
  const text = (v: string | null) => (v && v.trim() ? v.trim() : undefined);
  const name = text(row.name);
  if (name) out.name = name;
  const email = text(row.contact_email);
  if (email) out.email = email;
  const phone = text(row.contact_phone);
  if (phone) out.phone = phone;
  const address = (row.address_lines ?? []).map((l) => l.trim()).filter(Boolean);
  if (address.length) out.address = address;
  const hours = parseHours(row.hours);
  if (hours.length) out.hours = hours;
  const delivery = text(row.delivery_info);
  if (delivery) out.deliveryInfo = delivery;
  const collection = text(row.collection_info);
  if (collection) out.collectionInfo = collection;
  return out;
}
