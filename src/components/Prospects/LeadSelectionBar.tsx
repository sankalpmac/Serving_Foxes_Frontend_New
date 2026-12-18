import { UserMinus, UserPlus } from "lucide-react";
import Button from "../common/Button";
import Select from "../common/Select";

interface LeadSelectionBarProps {
  selectedCount: number;
  withCallerCount: number; // ticked leads that already have a caller
  callers: { id: string; name: string }[];
  bulkCaller: string; // the caller chosen in "Choose caller…", "" when none
  onBulkCallerChange: (value: string) => void;
  assigning: boolean;
  onAssign: () => void;
  onUnassign: () => void;
  onClear: () => void;
}

// Shown while leads are ticked: give them to a caller, take the caller off, or untick all.
const LeadSelectionBar = ({
  selectedCount,
  withCallerCount,
  callers,
  bulkCaller,
  onBulkCallerChange,
  assigning,
  onAssign,
  onUnassign,
  onClear,
}: LeadSelectionBarProps) => {
  const callerOptions = [
    { value: "", label: "Choose caller…" },
    ...callers.map((caller) => ({ value: caller.id, label: caller.name })),
  ];

  let callerNote = " · none have a caller";
  if (withCallerCount === selectedCount) callerNote = " · all have a caller";
  else if (withCallerCount > 0)
    callerNote = ` · ${withCallerCount} have a caller`;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md border border-primary/40 bg-primary/5 p-1">
      <span className="px-1 text-xs">
        <strong>{selectedCount}</strong> selected{callerNote}
      </span>
      <Select
        value={bulkCaller}
        options={callerOptions}
        onChange={onBulkCallerChange}
        label="Caller to assign"
        className="h-8 w-40"
      />
      <Button size="sm" disabled={!bulkCaller || assigning} onClick={onAssign}>
        <UserPlus />
        {withCallerCount > 0 ? "Assign / move" : "Assign"} ({selectedCount})
      </Button>
      {withCallerCount > 0 && (
        <Button
          size="sm"
          variant="outline"
          title="Remove the caller from the ticked leads that have one"
          disabled={assigning}
          onClick={onUnassign}
        >
          <UserMinus /> Unassign ({withCallerCount})
        </Button>
      )}
      <Button
        size="sm"
        variant="ghost"
        title="Deselect all ticked leads"
        onClick={onClear}
      >
        Clear
      </Button>
    </div>
  );
};

export default LeadSelectionBar;
