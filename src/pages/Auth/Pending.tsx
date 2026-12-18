import { useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import PendingApproval from "../../components/Auth/PendingApproval";
import { useAuth } from "../../context/AuthContext";
import { homePath } from "../../utils/roles";

const Pending = () => {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  // Check every 5 seconds whether an admin has approved the account.
  useEffect(() => {
    const interval = setInterval(() => refreshUser(), 5000);
    return () => clearInterval(interval);
  }, [refreshUser]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.status === "approved") {
    return <Navigate to={homePath(user.role)} replace />;
  }

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <PendingApproval
        rejected={user.status === "rejected"}
        onCheckAgain={refreshUser}
        onSignOut={handleSignOut}
      />
    </div>
  );
};

export default Pending;
