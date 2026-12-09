import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { overridesFromRow, type PublicOverrides } from "./settings";

// Public restaurant details only: read with the publishable key, so the database's own
// rules decide what a visitor may see (notification destinations are never included).
export async function fetchPublicOverrides(): Promise<PublicOverrides> {
  try {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return {};
    const client = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });
    const { data, error } = await client
      .from("restaurant_settings")
      .select("name, contact_email, contact_phone, address_lines, hours, delivery_info, collection_info")
      .maybeSingle();
    if (error) {
      console.error("settings read failed", error.message);
      return {};
    }
    return overridesFromRow(data);
  } catch (e) {
    console.error("settings read failed", e instanceof Error ? e.message : e);
    return {};
  }
}
