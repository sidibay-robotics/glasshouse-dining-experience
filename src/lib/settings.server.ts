import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { overridesFromRow, type PublicOverrides } from "./settings";

// Safely fetch public restaurant details using the server-side admin client.
// This runs on the server only, so public users cannot query the table directly.
export async function fetchPublicOverrides(): Promise<PublicOverrides> {
  try {
    const { data, error } = await supabaseAdmin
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
