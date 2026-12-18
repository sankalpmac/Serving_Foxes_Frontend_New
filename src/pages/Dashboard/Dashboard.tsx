import WelcomeCard from "../../components/Dashboard/WelcomeCard";
import { useAuth } from "../../context/AuthContext";
import { ROLE_LABEL } from "../../utils/roles";

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) return null;

  return <WelcomeCard name={user.fullName || user.email} roleLabel={ROLE_LABEL[user.role]} />;
};

export default Dashboard;
