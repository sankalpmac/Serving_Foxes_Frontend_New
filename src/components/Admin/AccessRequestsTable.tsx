import { Check, X } from "lucide-react";
import type { Member } from "../../types";
import Button from "../common/Button";
import { Table, Td, Th, Tr } from "../common/Table";

interface AccessRequestsTableProps {
  requests: Member[];
  loading: boolean;
  busyId: string | null; // the member whose change is being saved
  onApprove: (memberId: string) => void;
  onDecline: (memberId: string) => void;
}

// People who signed up and are waiting for an admin.
const AccessRequestsTable = ({
  requests,
  loading,
  busyId,
  onApprove,
  onDecline,
}: AccessRequestsTableProps) => {
  return (
    <div className="surface-panel overflow-hidden">
      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Requested</Th>
            <Th className="text-right">Decision</Th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <Tr>
              <Td colSpan={4}>Loading…</Td>
            </Tr>
          ) : requests.length === 0 ? (
            <Tr>
              <Td colSpan={4} className="text-muted-foreground">
                No sign-ups waiting.
              </Td>
            </Tr>
          ) : (
            requests.map((member) => (
              <Tr key={member.id}>
                <Td>{member.fullName ?? "—"}</Td>
                <Td>{member.email}</Td>
                <Td>{new Date(member.createdAt).toLocaleDateString()}</Td>
                <Td className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      disabled={busyId === member.id}
                      onClick={() => onApprove(member.id)}
                    >
                      <Check /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === member.id}
                      onClick={() => onDecline(member.id)}
                    >
                      <X /> Decline
                    </Button>
                  </div>
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default AccessRequestsTable;
