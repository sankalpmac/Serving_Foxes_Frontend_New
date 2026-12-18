import type { AssignableRole, Member } from "../../types";
import { ASSIGNABLE_ROLES, ROLE_LABEL } from "../../utils/roles";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Select from "../common/Select";
import Switch from "../common/Switch";
import { Table, Td, Th, Tr } from "../common/Table";

interface MembersTableProps {
  members: Member[];
  loading: boolean;
  currentUserId: string;
  busyId: string | null; // the member whose change is being saved
  onRoleChange: (memberId: string, role: AssignableRole) => void;
  onStatusChange: (memberId: string, status: "approved" | "rejected") => void;
  onWarmFlowChange: (memberId: string, allowed: boolean) => void;
  onInterestedLeadsChange: (memberId: string, allowed: boolean) => void;
}

const ROLE_OPTIONS = ASSIGNABLE_ROLES.map((role) => ({ value: role, label: ROLE_LABEL[role] }));

const StatusBadge = ({ status }: { status: string }) => {
  if (status === "approved") return <Badge variant="success">Approved</Badge>;
  if (status === "rejected") return <Badge variant="destructive">Declined</Badge>;
  return <Badge variant="secondary">Pending</Badge>;
};

// Everyone an admin has already decided on: change role, extra access, or revoke.
const MembersTable = ({
  members,
  loading,
  currentUserId,
  busyId,
  onRoleChange,
  onStatusChange,
  onWarmFlowChange,
  onInterestedLeadsChange,
}: MembersTableProps) => {
  return (
    <div className="surface-panel overflow-hidden">
      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Role</Th>
            <Th>Status</Th>
            <Th>Warm Flow</Th>
            <Th>Interested leads</Th>
            <Th className="text-right">Change</Th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <Tr>
              <Td colSpan={7}>Loading…</Td>
            </Tr>
          ) : members.length === 0 ? (
            <Tr>
              <Td colSpan={7} className="text-muted-foreground">
                No members yet.
              </Td>
            </Tr>
          ) : (
            members.map((member) => {
              const isMe = member.id === currentUserId;
              const isAdmin = member.role === "admin";
              const isApproved = member.status === "approved";
              const busy = busyId === member.id;
              const name = member.fullName || member.email;

              return (
                <Tr key={member.id}>
                  <Td>{member.fullName ?? "—"}</Td>
                  <Td>{member.email}</Td>

                  <Td>
                    {isMe || isAdmin ? (
                      <Badge variant="outline">{ROLE_LABEL[member.role]}</Badge>
                    ) : (
                      <Select
                        className="h-8 w-52"
                        label={`Role for ${member.email}`}
                        value={member.role}
                        options={ROLE_OPTIONS}
                        disabled={busy}
                        onChange={(role) => onRoleChange(member.id, role as AssignableRole)}
                      />
                    )}
                  </Td>

                  <Td>
                    <StatusBadge status={member.status} />
                  </Td>

                  <Td>
                    {isAdmin ? (
                      <span className="text-xs text-muted-foreground">Always allowed</span>
                    ) : (
                      <Switch
                        label={`Warm Flow access for ${name}`}
                        checked={member.warmFlow}
                        disabled={!isApproved || busy}
                        onChange={(allowed) => onWarmFlowChange(member.id, allowed)}
                      />
                    )}
                  </Td>

                  <Td>
                    {isAdmin ? (
                      <span className="text-xs text-muted-foreground">Always allowed</span>
                    ) : (
                      <Switch
                        label={`Interested leads access for ${name}`}
                        checked={member.interestedLeads}
                        disabled={!isApproved || busy}
                        onChange={(allowed) => onInterestedLeadsChange(member.id, allowed)}
                      />
                    )}
                  </Td>

                  <Td className="text-right">
                    {isMe ? (
                      <span className="text-xs text-muted-foreground">That's you</span>
                    ) : isAdmin ? (
                      <span className="text-xs text-muted-foreground">Admins can't be changed</span>
                    ) : isApproved ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => onStatusChange(member.id, "rejected")}
                      >
                        Revoke access
                      </Button>
                    ) : (
                      <Button size="sm" disabled={busy} onClick={() => onStatusChange(member.id, "approved")}>
                        Approve
                      </Button>
                    )}
                  </Td>
                </Tr>
              );
            })
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default MembersTable;
