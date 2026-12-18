import { Download, Eye } from "lucide-react";
import type { EmailList } from "../../types";
import Button from "../common/Button";

interface EmailListCardProps {
  list: EmailList;
  exporting: boolean;
  onView: (list: EmailList) => void;
  onExport: (list: EmailList) => void;
}

// One list: its name, how many leads, the description, and View / Export.
const EmailListCard = ({
  list,
  exporting,
  onView,
  onExport,
}: EmailListCardProps) => {
  return (
    <div className="surface-panel flex items-center justify-between p-5">
      <div>
        <p className="font-medium">{list.name}</p>
        <p className="text-sm text-muted-foreground">
          {list.leadCount} lead{list.leadCount === 1 ? "" : "s"}
          {list.description ? ` · ${list.description}` : ""}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => onView(list)}>
          <Eye /> View
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={exporting}
          onClick={() => onExport(list)}
        >
          <Download /> Export
        </Button>
      </div>
    </div>
  );
};

export default EmailListCard;
