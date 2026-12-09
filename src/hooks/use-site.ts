import { useMemo } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { mergeSite, type PublicOverrides, type SiteInfo } from "@/lib/settings";

const root = getRouteApi("__root__");

/** Restaurant details for display: the dashboard's saved settings over the built-in demonstration values. */
export function useSite(): SiteInfo {
  const overrides = root.useLoaderData() as PublicOverrides | undefined;
  return useMemo(() => mergeSite(overrides), [overrides]);
}
