import type { Lead } from "../../types";
import Button from "../common/Button";
import Modal from "../common/Modal";

interface DeleteLeadModalProps {
  lead: Lead | null; // the lead to delete; null keeps the window closed
  step: 1 | 2; // two confirmations, same as the old app
  deleting: boolean;
  onContinue: () => void;
  onConfirm: () => void;
  onClose: () => void;
}

const DeleteLeadModal = ({
  lead,
  step,
  deleting,
  onContinue,
  onConfirm,
  onClose,
}: DeleteLeadModalProps) => {
  if (!lead) return null;

  if (step === 1) {
    return (
      <Modal
        open
        onClose={onClose}
        className="max-w-md"
        title="Delete 1 lead?"
        description={`This permanently removes the lead (${lead.fullName}) along with their call history and timeline. This cannot be undone.`}
        footer={
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={onContinue}>
              Yes, continue
            </Button>
          </>
        }
      />
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      className="max-w-md"
      title="Final confirmation"
      description="Last chance — 1 lead will be deleted forever. There is no way to recover it."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            No, keep it
          </Button>
          <Button variant="destructive" disabled={deleting} onClick={onConfirm}>
            {deleting ? "Deleting…" : "Delete permanently"}
          </Button>
        </>
      }
    />
  );
};

export default DeleteLeadModal;
