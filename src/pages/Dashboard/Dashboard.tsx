import { useEffect, useState } from "react";

import { getDashboardStats } from "../../api/dashboardApi";
import Button from "../../components/common/Button";
import DashboardLinks from "../../components/Dashboard/DashboardLinks";
import DashboardStatCards from "../../components/Dashboard/DashboardStatCards";
import { useAuth } from "../../context/AuthContext";
import type { DashboardStats } from "../../types";

const REFRESH_EVERY_MS = 30_000; // same as the old app

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0); // the Retry button adds 1, which loads again

  const { user } = useAuth();

  // Load the numbers now, then again every 30 seconds while the page is open.
  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await getDashboardStats();
        setStats(response.data);
        setFailed(false);
      } catch {
        setFailed(true);
      }
    };

    loadStats();
    const timer = setInterval(loadStats, REFRESH_EVERY_MS);
    return () => clearInterval(timer);
  }, [retryCount]);

  if (!user) return null;

  const isAdmin = user.role === "admin";
  const firstName = user.fullName?.split(" ")[0];

  return (
    <div>
      <div className="mb-5">
        <h2 className="font-display text-2xl font-semibold">
          Hello{firstName ? `, ${firstName}` : ""}
        </h2>
        <p className="text-sm text-muted-foreground">
          {isAdmin ? "Your workspace and assigned work" : "Your assigned work"}
        </p>
      </div>

      {failed && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center gap-2 text-sm text-destructive"
        >
          Couldn't load your assigned leads.
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRetryCount(retryCount + 1)}
          >
            Retry
          </Button>
        </div>
      )}

      <DashboardStatCards stats={failed ? null : stats} isAdmin={isAdmin} />
      <DashboardLinks isAdmin={isAdmin} />
    </div>
  );
};

export default Dashboard;
