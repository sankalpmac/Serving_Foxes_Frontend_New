import { Download } from "lucide-react";
import type { ImportSummary, ParserExclusion } from "../../types";
import { EXCLUSION_LABEL } from "../../utils/leadImport";
import Button from "../common/Button";
import Modal from "../common/Modal";

interface ImportSummaryModalProps {
  summary: ImportSummary | null; // null keeps the window closed
  onDownloadExcluded: () => void;
  onClose: () => void;
}

const StatBox = ({
  value,
  label,
  color,
}: {
  value: number;
  label: string;
  color?: string;
}) => (
  <div className="rounded-md border p-3">
    <div className={`text-2xl font-semibold ${color ?? ""}`}>
      {value.toLocaleString()}
    </div>
    <div className="text-xs text-muted-foreground">{label}</div>
  </div>
);

// "Import summary": what was saved and what the Lead Parser kept out.
const ImportSummaryModal = ({
  summary,
  onDownloadExcluded,
  onClose,
}: ImportSummaryModalProps) => {
  if (!summary) return null;

  const countOf = (reason: ParserExclusion) =>
    summary.excluded.filter((row) => row.reason === reason).length;

  return (
    <Modal
      open
      onClose={onClose}
      title="Import summary"
      description={summary.fileName}
    >
      <div className="space-y-3 text-sm">
        <div className="grid grid-cols-3 gap-2">
          <StatBox value={summary.total} label="Total rows" />
          <StatBox
            value={summary.saved}
            label="Saved"
            color="text-emerald-600"
          />
          <StatBox
            value={summary.excluded.length}
            label="Excluded"
            color="text-amber-600"
          />
        </div>
        <ul className="space-y-1 text-muted-foreground">
          <li>
            {EXCLUSION_LABEL.no_number}:{" "}
            <b className="text-foreground">
              {countOf("no_number").toLocaleString()}
            </b>
          </li>
          <li>
            {EXCLUSION_LABEL.not_active}:{" "}
            <b className="text-foreground">
              {countOf("not_active").toLocaleString()}
            </b>
          </li>
          {summary.followUps > 0 && (
            <li>
              Follow-ups / call-backs kept without checking:{" "}
              <b className="text-foreground">
                {summary.followUps.toLocaleString()}
              </b>
            </li>
          )}
          {summary.skipped > 0 && (
            <li>
              Skipped, already in Leads:{" "}
              <b className="text-foreground">
                {summary.skipped.toLocaleString()}
              </b>
            </li>
          )}
        </ul>
        <div className="flex justify-end gap-2">
          {summary.excluded.length > 0 && (
            <Button variant="outline" onClick={onDownloadExcluded}>
              <Download /> Download excluded rows
            </Button>
          )}
          <Button onClick={onClose}>Done</Button>
        </div>
      </div>
    </Modal>
  );
};

export default ImportSummaryModal;
