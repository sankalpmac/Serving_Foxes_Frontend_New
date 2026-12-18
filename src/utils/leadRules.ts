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
