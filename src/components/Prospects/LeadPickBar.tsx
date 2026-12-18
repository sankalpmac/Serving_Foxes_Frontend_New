import type { ChangeEvent } from "react";
import Button from "../common/Button";
import Input from "../common/Input";
import Select from "../common/Select";

interface LeadPickBarProps {
  count: string; // what is typed in the box
  onCountChange: (value: string) => void;
  callers: { id: string; name: string }[];
  pickFrom: string; // the caller chosen in "or from", "" when none
  picking: boolean;
  onPick: (owner: string) => void; // "__unassigned__" or a caller's id
}

// "Pick [10] Unassigned or from [A caller…]": ticks that many leads matching the filters on screen.
const LeadPickBar = ({
  count,
  onCountChange,
  callers,
  pickFrom,
  picking,
  onPick,
}: LeadPickBarProps) => {
  const callerOptions = [
    { value: "", label: "A caller…" },
    ...callers.map((caller) => ({ value: caller.id, label: caller.name })),
  ];

  return (
    <div className="flex items-center gap-1.5 rounded-md border border-border p-1">
      <span className="pl-1 text-xs text-muted-foreground">Pick</span>
      <Input
        type="number"
        min={1}
        value={count}
        onChange={(e: ChangeEvent<HTMLInputElement>) =>
          onCountChange(e.target.value)
        }
        className="h-8 w-16"
        aria-label="How many leads to pick"
      />
      <Button
        size="sm"
        variant="outline"
        title="Tick that many leads that have no caller yet"
        disabled={picking}
        onClick={() => onPick("__unassigned__")}
      >
        Unassigned
      </Button>
      <span className="text-xs text-muted-foreground">or from</span>
      <Select
        value={pickFrom}
        options={callerOptions}
        onChange={(value) => value && onPick(value)}
        label="Pick leads from a caller"
        disabled={picking}
        className="h-8 w-40"
      />
    </div>
  );
};

export default LeadPickBar;
