import { Check, MailOpen } from "lucide-react";
import type { LeadDetails, TimelineEntry } from "../../types";
import { humanize } from "../../utils/format";
import Badge from "../common/Badge";
import Button from "../common/Button";
import SidePanel from "../common/SidePanel";
import CallStatusBadge from "./CallStatusBadge";
import LeadTimeline from "./LeadTimeline";

interface LeadDetailsPanelProps {
  open: boolean;
  lead: LeadDetails | null; // null while it is loading
  timeline: TimelineEntry[];
  loadingTimeline: boolean;
  markingRead: boolean;
  onMarkRead: () => void;
  onClose: () => void;
}

// The side panel that opens when you click a lead: its details and full timeline.
const LeadDetailsPanel = ({
  open,
  lead,
  timeline,
  loadingTimeline,
  markingRead,
  onMarkRead,
  onClose,
}: LeadDetailsPanelProps) => {
  const otherEmails = (lead?.extraEmails ?? [])
    .filter((email) => email && email !== lead?.email)
    .join(", ");

  // Only the rows that have a value are shown.
  const rows = lead
    ? [
        ["Email", lead.email],
        ["Other emails", otherEmails || null],
        ["Phone", lead.phone],
        ["Company", lead.company],
        ["Job title", lead.jobTitle],
        ["Website", lead.website],
        ["Source", lead.source],
      ].filter(([, value]) => Boolean(value))
    : [];

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={lead?.fullName ?? "Lead details"}
      description={
        [lead?.company, lead?.jobTitle].filter(Boolean).join(" · ") ||
        "Everything recorded about this lead"
      }
    >
      {!lead ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="flex flex-1 flex-col gap-5">
          {lead.unreadReplyAt && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2.5 text-sm">
              <span className="flex items-center gap-2 font-medium">
                <MailOpen className="size-4 text-primary" /> This lead has an
                unread reply
              </span>
              <Button size="sm" onClick={onMarkRead} disabled={markingRead}>
                <Check /> {markingRead ? "Saving…" : "Mark reply as read"}
              </Button>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary">{humanize(lead.status)}</Badge>
            <CallStatusBadge status={lead.callStatus ?? "new"} />
            {lead.lastCallOutcome && (
              <Badge variant="outline">{humanize(lead.lastCallOutcome)}</Badge>
            )}
            {lead.contactStoppedAt && (
              <Badge variant="destructive">Contact stopped</Badge>
            )}
          </div>

          <dl className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card/50 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex gap-3 px-3 py-2">
                <dt className="w-20 shrink-0 text-muted-foreground">{label}</dt>
                <dd className="min-w-0 break-words font-medium">{value}</dd>
              </div>
            ))}
            <div className="flex gap-3 px-3 py-2">
              <dt className="w-20 shrink-0 text-muted-foreground">Added</dt>
              <dd className="font-medium">
                {new Date(lead.createdAt).toLocaleDateString(undefined, {
                  dateStyle: "medium",
                })}
              </dd>
            </div>
          </dl>

          {lead.notes && (
            <p className="whitespace-pre-wrap rounded-lg border border-border bg-card/50 px-3 py-2 text-sm text-muted-foreground">
              {lead.notes}
            </p>
          )}

          <LeadTimeline entries={timeline} loading={loadingTimeline} />
        </div>
      )}
    </SidePanel>
  );
};

export default LeadDetailsPanel;
