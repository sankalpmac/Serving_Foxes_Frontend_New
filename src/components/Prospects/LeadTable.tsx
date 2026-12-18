import type { Lead } from "../../types";
import Checkbox from "../common/Checkbox";
import { Table, Td, Th, Tr } from "../common/Table";
import LeadRow from "./LeadRow";

interface LeadTableProps {
  leads: Lead[];
  loading: boolean;
  hasAnyLeads: boolean; // false when the database has no leads at all
  callerNames: Record<string, string>; // caller id -> name
  canManage: boolean; // managers may tick, assign, edit and delete
  selected: Record<string, string | null>; // ticked lead id -> its caller
  onToggle: (lead: Lead, checked: boolean) => void;
  onTogglePage: (checked: boolean) => void; // tick or untick every lead on this page
  onAssign: (lead: Lead, memberId: string | null) => void;
  onOpenDetails: (lead: Lead) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

const LeadTable = ({
  leads,
  loading,
  hasAnyLeads,
  callerNames,
  canManage,
  selected,
  onToggle,
  onTogglePage,
  onAssign,
  onOpenDetails,
  onEdit,
  onDelete,
}: LeadTableProps) => {
  const columns = canManage ? 9 : 8;
  const allOnPageTicked =
    leads.length > 0 && leads.every((lead) => lead.id in selected);

  // For the caller dropdown in each row
  const callerOptions = [
    { value: "__unassigned__", label: "Unassigned" },
    ...Object.entries(callerNames).map(([id, name]) => ({
      value: id,
      label: name,
    })),
  ];

  return (
    <div className="surface-panel overflow-x-auto">
      <Table>
        <thead>
          <tr>
            {canManage && (
              <Th className="w-10">
                <Checkbox
                  checked={allOnPageTicked}
                  onChange={onTogglePage}
                  label="Select all leads on this page"
                />
              </Th>
            )}
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Phone</Th>
            <Th>Company</Th>
            <Th>Website</Th>
            <Th>Assigned caller</Th>
            <Th>Call status</Th>
            <Th className="w-10">
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {loading && leads.length === 0 ? (
            <Tr>
              <Td colSpan={columns}>Loading…</Td>
            </Tr>
          ) : leads.length === 0 ? (
            <Tr>
              <Td colSpan={columns} className="text-muted-foreground">
                {hasAnyLeads
                  ? "No leads match these filters."
                  : "No leads yet — add one."}
              </Td>
            </Tr>
          ) : (
            leads.map((lead) => (
              <LeadRow
                key={lead.id}
                lead={lead}
                callerName={
                  lead.assignedTo
                    ? (callerNames[lead.assignedTo] ?? "Unknown")
                    : null
                }
                canManage={canManage}
                checked={lead.id in selected}
                callerOptions={callerOptions}
                onToggle={onToggle}
                onAssign={onAssign}
                onOpenDetails={onOpenDetails}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default LeadTable;
