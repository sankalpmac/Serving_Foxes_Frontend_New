import { Loader2 } from "lucide-react";
import type { ImportDupeStats } from "../../types";

interface CsvDuplicateStepProps {
  stats: ImportDupeStats | null; // null while checking
  existingChoice: "skip" | "import" | null;
  onExistingChoiceChange: (choice: "skip" | "import") => void;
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

// Step 3: how the CSV compares to existing leads, and what to do with rows already in Leads.
const CsvDuplicateStep = ({
  stats,
  existingChoice,
  onExistingChoiceChange,
}: CsvDuplicateStepProps) => {
  if (!stats) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Checking phone numbers
        against Leads…
      </div>
    );
  }

  const plural = (count: number) => (count === 1 ? "" : "s");

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
      <div className="grid gap-2 sm:grid-cols-2">
        <StatBox value={stats.total} label="Rows in your CSV" />
        <StatBox
          value={stats.newCount}
          label="New — not in Leads, not repeated"
          color="text-emerald-600"
        />
        <StatBox
          value={stats.existing}
          label="Already in Leads — same phone as an existing lead"
          color="text-amber-600"
        />
        <StatBox
          value={stats.repeated}
          label="Repeated inside this CSV — same phone on more than one row"
          color="text-amber-600"
        />
      </div>

      {stats.noPhone > 0 && (
        <p className="text-xs text-muted-foreground">
          {stats.noPhone.toLocaleString()} row{plural(stats.noPhone)} ha
          {stats.noPhone === 1 ? "s" : "ve"} no phone number and will be
          imported as new.
        </p>
      )}

      {stats.existing > 0 && (
        <div className="space-y-2 rounded-md border border-amber-500/40 bg-amber-500/5 p-3">
          <p className="text-sm font-medium">
            What should happen to the {stats.existing.toLocaleString()} row
            {plural(stats.existing)} already in Leads?
          </p>
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="radio"
              name="existing-choice"
              className="mt-1 accent-primary"
              checked={existingChoice === "skip"}
              onChange={() => onExistingChoiceChange("skip")}
            />
            <span>
              <span className="font-medium">Don't import them</span>
              <span className="block text-xs text-muted-foreground">
                These rows are skipped; the existing leads stay untouched.
                Re-importing the same file adds nothing again.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="radio"
              name="existing-choice"
              className="mt-1 accent-primary"
              checked={existingChoice === "import"}
              onChange={() => onExistingChoiceChange("import")}
            />
            <span>
              <span className="font-medium">Import them anyway</span>
              <span className="block text-xs text-muted-foreground">
                They are added as new leads tagged to this CSV — clean them up
                later in this CSV's Duplicates tab.
              </span>
            </span>
          </label>
        </div>
      )}

      {stats.repeated > 0 && (
        <p className="text-xs text-muted-foreground">
          The {stats.repeated.toLocaleString()} repeated row
          {plural(stats.repeated)} will be imported — decide which copies to
          keep afterwards in this CSV's Duplicates tab.
        </p>
      )}
    </div>
  );
};

export default CsvDuplicateStep;
