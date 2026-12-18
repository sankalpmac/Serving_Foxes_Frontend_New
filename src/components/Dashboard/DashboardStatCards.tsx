import { ContactRound, PhoneCall, UserCheck, Users } from "lucide-react";
import type { DashboardStats } from "../../types";
import { cn } from "../../utils/cn";
import StatCard from "./StatCard";

interface DashboardStatCardsProps {
  stats: DashboardStats | null; // null while loading or after an error
  isAdmin: boolean;
}

// Shows "—" until the numbers arrive, then 1,234 style numbers.
const show = (count: number | null | undefined): string => {
  return count === null || count === undefined ? "—" : count.toLocaleString();
};

const DashboardStatCards = ({ stats, isAdmin }: DashboardStatCardsProps) => {
  return (
    <div
      className={cn(
        "grid gap-4",
        isAdmin ? "sm:grid-cols-2 xl:grid-cols-4" : "max-w-lg",
      )}
    >
      {isAdmin && (
        <StatCard
          icon={ContactRound}
          label="All leads"
          value={show(stats?.leads)}
        />
      )}
      <StatCard
        icon={PhoneCall}
        label="Leads assigned to me"
        value={show(stats?.assigned)}
      />
      {isAdmin && (
        <StatCard
          icon={Users}
          label="Candidates"
          value={show(stats?.candidates)}
        />
      )}
      {isAdmin && (
        <StatCard
          icon={UserCheck}
          label="Access requests"
          value={show(stats?.pending)}
          hint="Waiting for your approval"
        />
      )}
    </div>
  );
};

export default DashboardStatCards;
