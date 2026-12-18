import type { Lead } from "../types";

// Leads the database will never delete (same rule as the old app, so the delete button can be greyed out):
// a follow-up in the future, or a last call outcome of "interested" or "callback".
// Returns the reason, or null when the lead can be deleted.
export const getDeleteBlockReason = (lead: Lead): string | null => {
  if (lead.followUpAt && new Date(lead.followUpAt).getTime() > Date.now()) {
    return "Has a future follow-up scheduled — clear the follow-up first.";
  }
  const outcome = lead.lastCallOutcome?.toLowerCase() ?? "";
  if (outcome === "interested" || outcome === "callback") {
    return `Latest call outcome is "${lead.lastCallOutcome}" — log a new outcome first.`;
  }
  return null;
};

// A lead with a caller and a follow-up waiting stays with that caller (only the Admin can move it).
export const isAssignmentLocked = (lead: Lead): boolean => {
  return Boolean(lead.assignedTo) && Boolean(lead.followUpAt);
};

export const LOCKED_MESSAGE =
  "This lead has a follow-up waiting, so it stays with its member until the follow-up is done.";
