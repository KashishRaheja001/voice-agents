import { describe, expect, it } from "vitest";
import { evaluateCallGuards, type GuardInput } from "./call-guards";

const base: GuardInput = {
  doNotCall: false,
  withinCallingHours: true,
  phone: "+919876543210",
  callInFlight: false,
  attempts: 0,
  maxAttempts: 3,
  usedMinutes: 0,
  monthlyLimit: 0,
};

const blocked = (over: Partial<GuardInput>) => evaluateCallGuards({ ...base, ...over });

describe("evaluateCallGuards", () => {
  it("allows a normal call", () => {
    expect(evaluateCallGuards(base)).toEqual({ ok: true });
  });

  it("blocks do-not-call with 409", () => {
    expect(blocked({ doNotCall: true })).toMatchObject({ ok: false, status: 409 });
  });

  it("blocks outside calling hours with 403 and says when calls are allowed", () => {
    const r = blocked({ withinCallingHours: false });
    expect(r).toMatchObject({ ok: false, status: 403 });
    expect(r.ok === false && r.error).toMatch(/IST/);
  });

  it("blocks an invalid phone number with 400", () => {
    expect(blocked({ phone: null })).toMatchObject({ ok: false, status: 400 });
  });

  it("blocks a second call while one is in flight", () => {
    expect(blocked({ callInFlight: true })).toMatchObject({ ok: false, status: 409 });
  });

  it("blocks after the attempt limit, and 0 means no limit", () => {
    expect(blocked({ attempts: 3 })).toMatchObject({ ok: false, status: 409 });
    expect(blocked({ attempts: 2 }).ok).toBe(true);
    expect(blocked({ attempts: 50, maxAttempts: 0 }).ok).toBe(true);
  });

  it("blocks at the monthly minute cap with 402, and 0 means no cap", () => {
    expect(blocked({ monthlyLimit: 100, usedMinutes: 100 })).toMatchObject({ ok: false, status: 402 });
    expect(blocked({ monthlyLimit: 100, usedMinutes: 99.5 }).ok).toBe(true);
    expect(blocked({ monthlyLimit: 0, usedMinutes: 9999 }).ok).toBe(true);
  });

  it("do-not-call is reported before every other reason", () => {
    expect(blocked({ doNotCall: true, withinCallingHours: false, phone: null })).toMatchObject({ status: 409 });
  });
});
