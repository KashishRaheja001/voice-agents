// Every reason a call must NOT start, in one pure function so the dashboard's Call
// button, the public callback form and the daily job all apply identical rules.
import { callingHoursMessage } from "@/lib/calling-hours";

export type GuardInput = {
  doNotCall: boolean;
  withinCallingHours: boolean;
  // Normalised E.164 number, or null if the stored number is not a valid Indian number.
  phone: string | null;
  // A call to this lead is already "Calling..." and younger than the in-flight window.
  callInFlight: boolean;
  attempts: number;
  // 0 means no limit.
  maxAttempts: number;
  usedMinutes: number;
  // 0 means no limit.
  monthlyLimit: number;
};

export type GuardResult = { ok: true } | { ok: false; status: number; error: string };

export function evaluateCallGuards(i: GuardInput): GuardResult {
  if (i.doNotCall) return { ok: false, status: 409, error: "This lead asked not to be called." };
  if (!i.withinCallingHours) return { ok: false, status: 403, error: callingHoursMessage() };
  if (!i.phone) {
    return { ok: false, status: 400, error: "This lead's phone number is not a valid Indian number." };
  }
  if (i.callInFlight) return { ok: false, status: 409, error: "A call to this lead is already in progress." };
  if (i.maxAttempts > 0 && i.attempts >= i.maxAttempts) {
    return { ok: false, status: 409, error: `This lead has already been called ${i.maxAttempts} times.` };
  }
  if (i.monthlyLimit > 0 && i.usedMinutes >= i.monthlyLimit) {
    return { ok: false, status: 402, error: "Monthly calling limit reached. Contact support to raise it." };
  }
  return { ok: true };
}
