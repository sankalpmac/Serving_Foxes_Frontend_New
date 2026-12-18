import { ContactRound, Users } from "lucide-react";
import LinkButton from "../common/LinkButton";

interface DashboardLinksProps {
  isAdmin: boolean;
}

// Shortcuts under the numbers, same as the old app.
const DashboardLinks = ({ isAdmin }: DashboardLinksProps) => {
  return (
    <div className="my-5 flex flex-wrap gap-2">
      <LinkButton to="/marketing" size="sm">
        <ContactRound /> Open prospects
      </LinkButton>
      <LinkButton to="/reminders" variant="outline" size="sm">
        Open follow-ups
      </LinkButton>
      {isAdmin && (
        <LinkButton to="/hiring" variant="outline" size="sm">
          <Users /> Open hiring
        </LinkButton>
      )}
    </div>
  );
};

export default DashboardLinks;
