import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  getAllMembers,
  updateInterestedLeadsAccess,
  updateMemberRole,
  updateMemberStatus,
  updateWarmFlowAccess,
} from "../../api/memberApi";
import AccessRequestsTable from "../../components/Admin/AccessRequestsTable";
import MembersTable from "../../components/Admin/MembersTable";
import Tabs from "../../components/common/Tabs";
import { useAuth } from "../../context/AuthContext";
import type { AssignableRole, Member } from "../../types";
import { handleApiError } from "../../utils/errorHandler";

const Admin = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("requests");

  const { user } = useAuth();

  // Load everyone once when the page opens.
  useEffect(() => {
    const loadMembers = async () => {
      try {
        const response = await getAllMembers();
        setMembers(response.data);
      } catch (error) {
        toast.error(handleApiError(error));
      } finally {
        setLoading(false);
      }
    };

    loadMembers();
  }, []);

  // After a change is saved, update that one member on screen (no need to reload the list).
  const updateMemberOnScreen = (memberId: string, changes: Partial<Member>) => {
    setMembers((current) =>
      current.map((member) =>
        member.id === memberId ? { ...member, ...changes } : member,
      ),
    );
  };

  // Runs one save: disables that member's buttons, shows the result as a toast.
  const save = async (
    memberId: string,
    request: () => Promise<{ message: string }>,
    changes: Partial<Member>,
  ) => {
    setBusyId(memberId);
    try {
      const response = await request();
      updateMemberOnScreen(memberId, changes);
      toast.success(response.message);
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = (
    memberId: string,
    status: "approved" | "rejected",
  ) => {
    save(memberId, () => updateMemberStatus(memberId, status), { status });
  };

  const handleRoleChange = (memberId: string, role: AssignableRole) => {
    save(memberId, () => updateMemberRole(memberId, role), { role });
  };

  const handleWarmFlowChange = (memberId: string, allowed: boolean) => {
    save(memberId, () => updateWarmFlowAccess(memberId, allowed), {
      warmFlow: allowed,
    });
  };

  const handleInterestedLeadsChange = (memberId: string, allowed: boolean) => {
    save(memberId, () => updateInterestedLeadsAccess(memberId, allowed), {
      interestedLeads: allowed,
    });
  };

  const pending = members.filter((member) => member.status === "pending");
  const decided = members.filter((member) => member.status !== "pending");

  const tabs = [
    { value: "requests", label: `Access requests (${pending.length})` },
    { value: "members", label: "Members" },
  ];

  return (
    <div>
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        fullWidth={false}
      />

      <div className="mt-4">
        {activeTab === "requests" ? (
          <AccessRequestsTable
            requests={pending}
            loading={loading}
            busyId={busyId}
            onApprove={(memberId) => handleStatusChange(memberId, "approved")}
            onDecline={(memberId) => handleStatusChange(memberId, "rejected")}
          />
        ) : (
          <MembersTable
            members={decided}
            loading={loading}
            currentUserId={user?.id ?? ""}
            busyId={busyId}
            onRoleChange={handleRoleChange}
            onStatusChange={handleStatusChange}
            onWarmFlowChange={handleWarmFlowChange}
            onInterestedLeadsChange={handleInterestedLeadsChange}
          />
        )}
      </div>
    </div>
  );
};

export default Admin;
