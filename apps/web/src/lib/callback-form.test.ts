import { afterEach, describe, expect, it, vi } from "vitest";
import {
  decideRateLimit,
  IP_LIMIT_PER_HOUR,
  ORG_LIMIT_PER_DAY,
  scheduleFor,
  validateCallbackInput,
} from "./callback-form";

const valid = { name: "Asha Verma", phone: "98765 43210", consent: true, website: "" };

describe("validateCallbackInput", () => {
  it("accepts a valid request and normalises the phone number", () => {
    const r = validateCallbackInput({ ...valid, company: "Verma Traders", service: "AI chatbot", message: "Need help" });
    expect(r).toEqual({
      ok: true,
      value: { name: "Asha Verma", phone: "+919876543210", company: "Verma Traders", service: "AI chatbot", message: "Need help" },
    });
  });

  it("requires the consent box", () => {
    expect(validateCallbackInput({ ...valid, consent: false })).toMatchObject({ ok: false });
    expect(validateCallbackInput({ ...valid, consent: "on" })).toMatchObject({ ok: false });
    expect(validateCallbackInput({ ...valid, consent: undefined })).toMatchObject({ ok: false });
  });

  it("treats a filled spam-trap field as a bot", () => {
    expect(validateCallbackInput({ ...valid, website: "http://spam.example" })).toEqual({ ok: false, bot: true });
  });

  it("rejects invalid phone numbers", () => {
    for (const phone of ["12345", "5876543210", "abcdefghij", ""]) {
      expect(validateCallbackInput({ ...valid, phone })).toMatchObject({ ok: false });
    }
  });

  it("rejects a missing or one-letter name", () => {
    expect(validateCallbackInput({ ...valid, name: "" })).toMatchObject({ ok: false });
    expect(validateCallbackInput({ ...valid, name: "A" })).toMatchObject({ ok: false });
  });

  it("drops an unknown service instead of storing it, and trims and caps text", () => {
    const r = validateCallbackInput({ ...valid, service: "<script>", message: "x".repeat(900) });
    expect(r.ok && r.value.service).toBeNull();
    expect(r.ok && r.value.message?.length).toBe(500);
  });

  it("rejects non-object input", () => {
    expect(validateCallbackInput(null)).toMatchObject({ ok: false });
    expect(validateCallbackInput("hello")).toMatchObject({ ok: false });
  });
});

describe("decideRateLimit", () => {
  const none = { ipHitsLastHour: 0, phoneHitsLastDay: 0, orgHitsLastDay: 0 };

  it("allows a first request", () => {
    expect(decideRateLimit(none)).toBe("ok");
  });

  it("limits one visitor per hour", () => {
    expect(decideRateLimit({ ...none, ipHitsLastHour: IP_LIMIT_PER_HOUR - 1 })).toBe("ok");
    expect(decideRateLimit({ ...none, ipHitsLastHour: IP_LIMIT_PER_HOUR })).toBe("ip");
  });

  it("limits one number to one request a day, without an error", () => {
    expect(decideRateLimit({ ...none, phoneHitsLastDay: 1 })).toBe("phone");
  });

  it("caps the whole workspace per day", () => {
    expect(decideRateLimit({ ...none, orgHitsLastDay: ORG_LIMIT_PER_DAY })).toBe("org");
  });

  it("reports the error cases before the silent one", () => {
    expect(decideRateLimit({ ipHitsLastHour: 9, phoneHitsLastDay: 1, orgHitsLastDay: 0 })).toBe("ip");
  });
});

describe("scheduleFor", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("returns null (call now) inside 9am to 9pm IST", () => {
    // 07:30 UTC = 13:00 IST
    expect(scheduleFor(new Date("2026-12-01T07:30:00Z"))).toBeNull();
  });

  it("returns the next 10:00 IST (04:30 UTC) at night", () => {
    // 20:00 UTC = 01:30 IST next day, so the next 10:00 IST is 04:30 UTC the same UTC date
    expect(scheduleFor(new Date("2026-12-01T20:00:00Z"))?.toISOString()).toBe("2026-12-02T04:30:00.000Z");
  });

  it("returns the same day's 10:00 IST in the early morning", () => {
    // 01:00 UTC = 06:30 IST
    expect(scheduleFor(new Date("2026-12-01T01:00:00Z"))?.toISOString()).toBe("2026-12-01T04:30:00.000Z");
  });

  it("always calls now when calling hours are switched off for testing", () => {
    vi.stubEnv("CALLING_HOURS_ENFORCED", "false");
    expect(scheduleFor(new Date("2026-12-01T20:00:00Z"))).toBeNull();
  });
});
