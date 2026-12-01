// Wording and behaviour that differ between workspace types. Pure, no I/O.
// real_estate: builders and brokers booking site visits.
// agency: our own sales agent booking meetings with callback-form leads.

export type WorkspaceKind = "real_estate" | "agency";

export const WORKSPACE_KINDS: WorkspaceKind[] = ["real_estate", "agency"];

export function normalizeKind(value: unknown): WorkspaceKind {
  return value === "agency" ? "agency" : "real_estate";
}

export type Labels = {
  kindName: string;
  // Lead status set when the agent books the main outcome.
  bookedStatus: string;
  bookedNav: string;
  bookedTitle: string;
  bookedIntro: string;
  bookedEmpty: string;
  bookedColumn: string;
  showProperties: boolean;
};

const LABELS: Record<WorkspaceKind, Labels> = {
  real_estate: {
    kindName: "Real estate",
    bookedStatus: "Site Visit",
    bookedNav: "Site Visits",
    bookedTitle: "Site Visits",
    bookedIntro: "Leads the AI agent booked for a visit. Confirm the slot with them before the day.",
    bookedEmpty: "No site visits booked yet.",
    bookedColumn: "Visit slot",
    showProperties: true,
  },
  agency: {
    kindName: "Agency",
    bookedStatus: "Meeting",
    bookedNav: "Meetings",
    bookedTitle: "Meetings",
    bookedIntro: "People the AI agent booked a call with. Confirm the slot with them before the day.",
    bookedEmpty: "No meetings booked yet.",
    bookedColumn: "Meeting slot",
    showProperties: false,
  },
};

export function labelsFor(kind: WorkspaceKind): Labels {
  return LABELS[kind];
}

// Every status a lead can have in either workspace type.
export const ALL_STATUSES = [
  "New",
  "Calling...",
  "Contacted",
  "Interested",
  "Site Visit",
  "Meeting",
  "Follow Up",
  "No Answer",
  "Not Interested",
];

export function statusesFor(kind: WorkspaceKind): string[] {
  const hidden = kind === "agency" ? "Site Visit" : "Meeting";
  return ALL_STATUSES.filter((s) => s !== hidden);
}

// callback_slug rules: lowercase letters, digits and hyphens, 3 to 40 characters.
const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/;
export function isValidSlug(value: string): boolean {
  return SLUG.test(value);
}
