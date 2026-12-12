import { describe, expect, it } from "vitest";
import { mergeSite, overridesFromRow, siteFromMatches, type SettingsRow } from "@/lib/settings";

const empty: SettingsRow = {
  name: null,
  contact_email: null,
  contact_phone: null,
  address_lines: null,
  hours: null,
  delivery_info: null,
  collection_info: null,
};

describe("restaurant details saved in the dashboard", () => {
  it("shows the saved restaurant name instead of the built-in one", () => {
    const shown = mergeSite(overridesFromRow({ ...empty, name: "SIDIBAY RESTAURANT" }));
    expect(shown.name).toBe("SIDIBAY RESTAURANT");
    expect(shown.description).not.toContain("AURELLE");
  });

  it("keeps the built-in name while none is saved", () => {
    expect(mergeSite(overridesFromRow({ ...empty, name: "   " })).name).toBe("AURELLE");
    expect(mergeSite(overridesFromRow(null)).name).toBe("AURELLE");
  });

  it("gives page titles the name the root route loaded", () => {
    const shown = siteFromMatches([
      { routeId: "__root__", loaderData: { name: "SIDIBAY RESTAURANT" } },
      { routeId: "/" },
    ]);
    expect(shown.name).toBe("SIDIBAY RESTAURANT");
  });
});
