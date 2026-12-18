import type { Lead } from "../../types";
import { Table, Td, Th, Tr } from "../common/Table";
import LeadRow from "./LeadRow";

interface LeadTableProps {
  leads: Lead[];
  loading: boolean;
  hasAnyLeads: boolean; // false when the database has no leads at all
  callerNames: Record<string, string>; // caller id -> name
  canManage: boolean; // managers may edit and delete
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
  onOpenDetails,
  onEdit,
  onDelete,
}: LeadTableProps) => {
  return (
    <div className="surface-panel overflow-x-auto">
      <Table>
        <thead>
          <tr>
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
              <Td colSpan={8}>Loading…</Td>
            </Tr>
          ) : leads.length === 0 ? (
            <Tr>
              <Td colSpan={8} className="text-muted-foreground">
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
