// Maps what the agent gathered on a call to a lead status. Pure function, no I/O.
import { labelsFor, type WorkspaceKind } from "@/lib/labels";

export type Classification = { status: string; interest_level: string };

// Calls shorter than this with nothing gathered are treated as unanswered.
export const NO_ANSWER_MAX_SECONDS = 8;

export function classify(
  interest: string | null,
  bookedSlot: string | null,
  doNotCall: boolean,
  durationSeconds: number | null = null,
  kind: WorkspaceKind = "real_estate"
): Classification {
  if (doNotCall) return { status: "Not Interested", interest_level: "Low" };
  // A booked slot is the main outcome: a site visit (real estate) or a meeting (agency).
  if (bookedSlot) return { status: labelsFor(kind).bookedStatus, interest_level: "High" };

  const i = (interest ?? "").toLowerCase();
  if (/\b(not|uninterested|no|nahi|nahin)\b/.test(i)) return { status: "Not Interested", interest_level: "Low" };
  if (/\b(follow|callback|busy|later)\b/.test(i)) return { status: "Follow Up", interest_level: "Medium" };
  if (/\b(interested|interest|yes|high|hot)\b/.test(i)) return { status: "Interested", interest_level: "High" };

  if (!i && durationSeconds !== null && durationSeconds < NO_ANSWER_MAX_SECONDS) {
    return { status: "No Answer", interest_level: "Pending" };
  }
  return { status: "Contacted", interest_level: "Pending Review" };
}
