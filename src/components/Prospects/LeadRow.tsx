import {
  ExternalLink,
  History,
  Lock,
  Mail,
  Pencil,
  Trash2,
} from "lucide-react";
import type { Lead } from "../../types";
import { toUrl } from "../../utils/format";
import {
  getDeleteBlockReason,
  isAssignmentLocked,
} from "../../utils/leadRules";
import Checkbox from "../common/Checkbox";
import Select from "../common/Select";
import { Td, Tr } from "../common/Table";
import CallStatusBadge from "./CallStatusBadge";

interface LeadRowProps {
  lead: Lead;
  callerName: string | null; // null when nobody is assigned
  canManage: boolean; // managers may tick, assign, edit and delete
  checked: boolean;
  callerOptions: { value: string; label: string }[]; // "Unassigned" + every caller
  onToggle: (lead: Lead, checked: boolean) => void;
  onAssign: (lead: Lead, memberId: string | null) => void;
  onOpenDetails: (lead: Lead) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

// Shows the text as a link when it looks like a website, otherwise as plain text.
const LinkOrText = ({ value }: { value: string | null }) => {
  if (!value) return <>—</>;
  const url = toUrl(value);
  if (!url) return <>{value}</>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="text-primary hover:underline"
    >
      {value}
    </a>
  );
};

const ICON_BUTTON =
  "cursor-pointer rounded p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

// One lead in the Prospects table.
const LeadRow = ({
  lead,
  callerName,
  canManage,
  checked,
  callerOptions,
  onToggle,
  onAssign,
  onOpenDetails,
  onEdit,
  onDelete,
}: LeadRowProps) => {
  const nameUrl = toUrl(lead.fullName);
  const otherEmails = (lead.extraEmails ?? []).filter(
    (email) => email && email !== lead.email,
  );
  const websiteUrl = lead.website
    ? (toUrl(lead.website) ?? `https://${lead.website}`)
    : null;
  const deleteBlockReason = getDeleteBlockReason(lead);

  return (
    // A lead that replied to an email is highlighted, like in the old app.
    <Tr
      className={
        lead.unreadReplyAt ? "bg-primary/10 hover:bg-primary/15" : undefined
      }
    >
      {canManage && (
        <Td>
          <Checkbox
            checked={checked}
            onChange={(value) => onToggle(lead, value)}
            label={`Select ${lead.fullName}`}
          />
        </Td>
      )}

      {/* Name (click to open the details), with a "Reply" badge when the lead answered an email */}
      <Td className="font-medium">
        <span className="inline-flex items-center gap-1.5">
          <button
            type="button"
            className="cursor-pointer text-left hover:underline"
            onClick={() => onOpenDetails(lead)}
          >
            {lead.fullName}
          </button>
          {lead.unreadReplyAt && (
            <button
              type="button"
              title="This lead replied to an email. Open the timeline to read it, then click Mark reply as read."
              onClick={() => onOpenDetails(lead)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground"
            >
              <Mail className="size-3" /> Reply
            </button>
          )}
          {nameUrl && (
            <a
              href={nameUrl}
              target="_blank"
              rel="noreferrer"
              title="Open link in new tab"
              className="shrink-0 text-muted-foreground transition-colors hover:text-primary"
            >
              <ExternalLink className="size-3.5" />
            </a>
          )}
        </span>
      </Td>

      {/* Email, plus "+2 more" when the email finder found other addresses */}
      <Td className="max-w-48">
        <span className="inline-flex max-w-full items-center gap-1.5">
          {lead.email ? (
            <span className="truncate">{lead.email}</span>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
          {otherEmails.length > 0 && (
            <span
              title={`Other emails found:\n${otherEmails.join("\n")}`}
              className="shrink-0 cursor-help rounded-full border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
            >
              +{otherEmails.length} more
            </span>
          )}
        </span>
      </Td>

      <Td className="max-w-48 truncate">
        <LinkOrText value={lead.phone} />
      </Td>
      <Td className="max-w-48 truncate">
        <LinkOrText value={lead.company} />
      </Td>

      <Td className="max-w-40 truncate">
        {lead.website && websiteUrl ? (
          <a
            href={websiteUrl}
            target="_blank"
            rel="noreferrer"
            className="text-primary hover:underline"
          >
            {lead.website.replace(/^https?:\/\//i, "")}
          </a>
        ) : (
          "—"
        )}
      </Td>

      {/* Managers pick the caller here; everyone else just sees the name */}
      <Td>
        {canManage ? (
          <div className="flex items-center gap-1">
            <Select
              value={lead.assignedTo ?? "__unassigned__"}
              options={callerOptions}
              onChange={(value) =>
                onAssign(lead, value === "__unassigned__" ? null : value)
              }
              label={`Caller for ${lead.fullName}`}
              className="w-44"
            />
            {isAssignmentLocked(lead) && (
              <span
                title="Follow-up waiting — stays with this member until it's done"
                aria-label="Assignment locked: follow-up waiting"
                className="text-warning"
              >
                <Lock className="size-3.5" />
              </span>
            )}
          </div>
        ) : (
          (callerName ?? (
            <span className="text-muted-foreground">Unassigned</span>
          ))
        )}
      </Td>

      <Td>
        <CallStatusBadge status={lead.callStatus ?? "new"} />
      </Td>

      {/* Details, edit, delete */}
      <Td>
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Lead details & timeline"
            aria-label={`Timeline for ${lead.fullName}`}
            className={ICON_BUTTON}
            onClick={() => onOpenDetails(lead)}
          >
            <History className="size-4" />
          </button>
          {canManage && (
            <>
              <button
                type="button"
                title="Edit lead"
                aria-label={`Edit ${lead.fullName}`}
                className={ICON_BUTTON}
                onClick={() => onEdit(lead)}
              >
                <Pencil className="size-4" />
              </button>
              <button
                type="button"
                title={deleteBlockReason ?? "Delete lead"}
                aria-label={`Delete ${lead.fullName}`}
                disabled={Boolean(deleteBlockReason)}
                className={`${ICON_BUTTON} hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted-foreground`}
                onClick={() => onDelete(lead)}
              >
                <Trash2 className="size-4" />
              </button>
            </>
          )}
        </div>
      </Td>
    </Tr>
  );
};

export default LeadRow;
