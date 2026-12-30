import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "fs";
import { firstLink } from "@/lib/verdict-display";

describe("firstLink", () => {
  it("takes the first address when CMC joins several with a comma", () => {
    expect(firstLink("https://holochain.org/,https://holo.host")).toBe("https://holochain.org/");
  });

  it("adds https to an address without a scheme", () => {
    expect(firstLink("t.me/motheriggy")).toBe("https://t.me/motheriggy");
  });

  it("returns null for empty values and anything that is not a web address", () => {
    for (const v of [null, "", " ", "javascript:alert(1)", "data:text/html,x", "n/a"]) expect(firstLink(v)).toBeNull();
  });

  it("produces one valid URL for every recorded token profile", { timeout: 30_000 }, () => {
    let checked = 0;
    for (const file of readdirSync("snapshots").filter((f) => f.endsWith(".json"))) {
      const profile = JSON.parse(readFileSync(`snapshots/${file}`, "utf8")).dossier?.profile;
      for (const field of [profile?.website, profile?.twitter, profile?.telegram]) {
        if (!field) continue;
        const link = firstLink(field);
        expect(link, `${file}: ${field}`).not.toBeNull();
        expect(link).not.toContain(",");
        expect(() => new URL(link as string)).not.toThrow();
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(100);
  });
});
