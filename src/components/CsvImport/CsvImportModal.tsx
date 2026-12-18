import { Loader2 } from "lucide-react";
import type { CsvDraft, CsvField, ImportDupeStats } from "../../types";
import {
  CSV_FIELDS,
  mappingComplete,
  mappingDecidedCount,
} from "../../utils/leadImport";
import Button from "../common/Button";
import Modal from "../common/Modal";
import CsvDuplicateStep from "./CsvDuplicateStep";
import CsvMatchStep from "./CsvMatchStep";

interface CsvImportModalProps {
  draft: CsvDraft | null; // null keeps the window closed
  step: 2 | 3; // 2 = Match CSV columns, 3 = Duplicate check
  stats: ImportDupeStats | null;
  checking: boolean; // checking phones against Leads
  existingChoice: "skip" | "import" | null;
  importing: boolean;
  parseProgress: { done: number; total: number } | null; // while the Lead Parser checks the rows
  onMappingChange: (field: CsvField, column: number) => void;
  onExistingChoiceChange: (choice: "skip" | "import") => void;
  onNext: () => void;
  onBack: () => void;
  onImport: () => void;
  onClose: () => void;
}

// The import window: step 2 (match columns) then step 3 (duplicate check and Import).
const CsvImportModal = ({
  draft,
  step,
  stats,
  checking,
  existingChoice,
  importing,
  parseProgress,
  onMappingChange,
  onExistingChoiceChange,
  onNext,
  onBack,
  onImport,
  onClose,
}: CsvImportModalProps) => {
  if (!draft) return null;

  const canImport =
    stats !== null &&
    !importing &&
    !(stats.existing > 0 && existingChoice === null);

  return (
    <Modal
      open
      onClose={importing ? () => {} : onClose} // can't be closed while saving
      className="flex max-h-[85vh] w-[calc(100vw-2rem)] max-w-2xl flex-col overflow-hidden"
      title={step === 2 ? "Match CSV columns" : "Duplicate check"}
      description={
        step === 2
          ? `Choose which column from ${draft.fileName} goes into each lead field — every field needs a decision.`
          : `Here's how ${draft.fileName} compares to the leads you already have.`
      }
    >
      {step === 2 ? (
        <CsvMatchStep draft={draft} onMappingChange={onMappingChange} />
      ) : (
        <CsvDuplicateStep
          stats={stats}
          existingChoice={existingChoice}
          onExistingChoiceChange={onExistingChoiceChange}
        />
      )}

      <div className="flex shrink-0 items-center justify-between gap-2 border-t pt-4">
        <span className="text-xs text-muted-foreground">
          {step === 2 &&
            `${mappingDecidedCount(draft.mapping)} of ${CSV_FIELDS.length} fields decided`}
        </span>

        {parseProgress && (
          <div className="flex-1 space-y-1">
            <p className="text-xs text-muted-foreground">
              Verifying with the Lead Parser…{" "}
              {parseProgress.done.toLocaleString()} of{" "}
              {parseProgress.total.toLocaleString()}
              {parseProgress.done === 0
                ? " (the first batch can take up to a minute)"
                : ""}
            </p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-primary/20">
              <div
                className="h-full bg-primary transition-all"
                style={{
                  width: `${parseProgress.total ? (parseProgress.done / parseProgress.total) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Button variant="ghost" disabled={importing} onClick={onClose}>
            Cancel
          </Button>
          {step === 2 ? (
            <Button
              disabled={!mappingComplete(draft.mapping) || checking}
              onClick={onNext}
            >
              {checking && <Loader2 className="animate-spin" />}
              Next
            </Button>
          ) : (
            <>
              <Button variant="outline" disabled={importing} onClick={onBack}>
                Back
              </Button>
              <Button disabled={!canImport} onClick={onImport}>
                {importing && <Loader2 className="animate-spin" />}
                Import leads
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default CsvImportModal;
