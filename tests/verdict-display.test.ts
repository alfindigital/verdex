import { describe, expect, it } from "vitest";
import { displayFor } from "@/lib/verdict-display";

describe("displayFor", () => {
  const result = { verdict: "LAYAK", label: "HIGH_RISK_FLAGS" };

  it("prefers the risk label over a conflicting legacy verdict in v2", () => {
    expect(displayFor({ schemaVersion: 2, result })).toEqual({ label: "HIGH RISK FLAGS", tone: "danger" });
  });

  it("retains the verdict for archived records and unknown v2 labels", () => {
    const legacy = { label: "ENTRY-WORTHY", tone: "safe" };
    expect(displayFor({ result })).toEqual(legacy);
    expect(displayFor({ schemaVersion: 2, result: { ...result, label: "NEW_LABEL" } })).toEqual(legacy);
  });

  it("shows insufficient evidence when neither label is known", () => {
    expect(displayFor({ schemaVersion: 2, result: { verdict: "OTHER", label: "NEW_LABEL" } }))
      .toEqual({ label: "INSUFFICIENT", tone: "unknown" });
  });
});
