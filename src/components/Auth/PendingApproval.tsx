import { Clock, XCircle } from "lucide-react";
import Button from "../common/Button";

interface PendingApprovalProps {
  rejected: boolean;
  onCheckAgain: () => void;
  onSignOut: () => void;
}

const PendingApproval = ({ rejected, onCheckAgain, onSignOut }: PendingApprovalProps) => {
  return (
    <div className="surface-panel max-w-md p-7 text-center">
      {rejected ? (
        <XCircle className="mx-auto size-8 text-destructive" />
      ) : (
        <Clock className="mx-auto size-8 text-primary" />
      )}

      <h1 className="mt-4 text-xl font-semibold">
        {rejected ? "Access was declined" : "Waiting for approval"}
      </h1>

      <p className="mt-2 text-sm text-muted-foreground">
        {rejected
          ? "This account is not currently available. Contact your team for help."
          : "Your workspace access is being reviewed. Thanks for your patience."}
      </p>

      <div className="mt-6 flex justify-center gap-2">
        {!rejected && (
          <Button variant="outline" onClick={onCheckAgain}>
            Check again
          </Button>
        )}
        <Button onClick={onSignOut}>Sign out</Button>
      </div>
    </div>
  );
};

export default PendingApproval;
