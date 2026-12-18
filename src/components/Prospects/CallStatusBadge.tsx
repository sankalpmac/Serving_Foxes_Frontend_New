import { humanize } from "../../utils/format";
import Badge from "../common/Badge";

// Green for called, amber for assigned, grey for everything else (same as the old app).
const CallStatusBadge = ({ status }: { status: string }) => {
  if (status === "called")
    return <Badge variant="success">{humanize(status)}</Badge>;
  if (status === "assigned")
    return <Badge variant="warning">{humanize(status)}</Badge>;
  return <Badge variant="secondary">{humanize(status)}</Badge>;
};

export default CallStatusBadge;
