import { describe, expect, it } from "vitest";
import { isValidSlug, labelsFor, normalizeKind, statusesFor } from "./labels";
import { formatProjectFacts, MAX_PROJECTS_IN_PROMPT } from "./project-facts";
import { DEMO_LEADS, DEMO_PROPERTIES } from "./demo-data";
import { normalizeIndianPhone } from "./phone";

describe("labels", () => {
  it("falls back to real estate for anything unknown", () => {
    expect(normalizeKind("agency")).toBe("agency");
    expect(normalizeKind("real_estate")).toBe("real_estate");
    expect(normalizeKind(undefined)).toBe("real_estate");
    expect(normalizeKind("hacker")).toBe("real_estate");
  });

  it("uses the right booked outcome per workspace type", () => {
    expect(labelsFor("real_estate").bookedStatus).toBe("Site Visit");
    expect(labelsFor("agency").bookedStatus).toBe("Meeting");
    expect(labelsFor("agency").showProperties).toBe(false);
  });

  it("hides the other workspace type's status", () => {
    expect(statusesFor("agency")).toContain("Meeting");
    expect(statusesFor("agency")).not.toContain("Site Visit");
    expect(statusesFor("real_estate")).toContain("Site Visit");
    expect(statusesFor("real_estate")).not.toContain("Meeting");
  });
});

describe("isValidSlug", () => {
  it("accepts lowercase letters, digits and inner hyphens, 3 to 40 characters", () => {
    for (const s of ["abc", "my-agency", "a1b2", "x".repeat(40)]) expect(isValidSlug(s)).toBe(true);
  });
  it("rejects everything else", () => {
    for (const s of ["", "ab", "-abc", "abc-", "My-Agency", "a b c", "a/b", "../x", "x".repeat(41)]) {
      expect(isValidSlug(s)).toBe(false);
    }
  });
});

describe("formatProjectFacts", () => {
  it("returns an empty string when there are no properties", () => {
    expect(formatProjectFacts([])).toBe("");
  });

  it("lists name, price and configurations, and skips empty fields", () => {
    const text = formatProjectFacts([
      { project_name: "Skyline", builder: "Acme", location: "Noida", price_range: "85 lakh to 1.4 crore", configurations: "2 BHK, 3 BHK" },
    ]);
    expect(text).toBe("- Skyline by Acme, Noida. Configurations: 2 BHK, 3 BHK. Price: 85 lakh to 1.4 crore");
  });

  it("includes at most five projects", () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ project_name: `P${i}`, location: "X" }));
    expect(formatProjectFacts(many).split("\n")).toHaveLength(MAX_PROJECTS_IN_PROMPT);
  });
});

describe("demo data", () => {
  it("never contains a number the app could dial", () => {
    for (const lead of DEMO_LEADS) expect(normalizeIndianPhone(lead.phone)).toBeNull();
  });

  it("has unique phone numbers (leads are unique per workspace and phone)", () => {
    const phones = DEMO_LEADS.map((l) => l.phone);
    expect(new Set(phones).size).toBe(phones.length);
  });

  it("marks every sample project as a demonstration", () => {
    for (const p of DEMO_PROPERTIES) expect(p.description).toMatch(/demonstration only/i);
  });
});
