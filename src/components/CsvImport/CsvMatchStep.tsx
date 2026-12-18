import type { CsvDraft, CsvField } from "../../types";
import { CSV_FIELDS } from "../../utils/leadImport";
import Label from "../common/Label";
import Select from "../common/Select";

interface CsvMatchStepProps {
  draft: CsvDraft;
  onMappingChange: (field: CsvField, column: number) => void; // -1 = "Don't match this field"
}

// Step 2: choose which CSV column goes into each lead field, with a preview of the first rows.
const CsvMatchStep = ({ draft, onMappingChange }: CsvMatchStepProps) => {
  const previewRows = draft.rows.slice(0, 3);

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
      <div className="grid gap-3 sm:grid-cols-2">
        {CSV_FIELDS.map((field) => {
          const usedByOthers = new Set(
            CSV_FIELDS.filter((other) => other.key !== field.key).map(
              (other) => draft.mapping[other.key],
            ),
          );
          const current = draft.mapping[field.key];
          // a column already matched to another field is left out of this list
          const columnOptions = draft.header
            .map((column, index) => ({
              value: String(index),
              label: `${column || `Column ${index + 1}`}${
                draft.rows[0]?.[index] ? ` — e.g. ${draft.rows[0][index]}` : ""
              }`,
            }))
            .filter((option) => !usedByOthers.has(Number(option.value)));
          const options = [
            { value: "", label: "Not selected" },
            ...(field.required
              ? []
              : [{ value: "-1", label: "Don't match this field" }]),
            ...columnOptions,
          ];

          return (
            <div key={field.key} className="min-w-0 space-y-1">
              <Label>
                {field.label}
                {field.required && <span className="text-destructive"> *</span>}
              </Label>
              <Select
                value={current === null ? "" : String(current)}
                options={options}
                onChange={(value) =>
                  value !== "" && onMappingChange(field.key, Number(value))
                }
                label={field.label}
                className="min-w-0"
              />
            </div>
          );
        })}
      </div>

      <div className="rounded-md border">
        <div className="border-b px-3 py-2 text-xs font-medium text-muted-foreground">
          Preview — first {previewRows.length} of {draft.rows.length} rows
        </div>
        <div className="max-h-48 max-w-full overflow-auto">
          <table className="min-w-max text-xs">
            <thead>
              <tr className="border-b">
                {draft.header.map((column, index) => (
                  <th
                    key={index}
                    className="whitespace-nowrap px-3 py-1.5 text-left font-medium"
                  >
                    {column || `Column ${index + 1}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {previewRows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b last:border-0">
                  {draft.header.map((_, columnIndex) => (
                    <td
                      key={columnIndex}
                      className="max-w-56 truncate whitespace-nowrap px-3 py-1.5 text-muted-foreground"
                      title={row[columnIndex] ?? ""}
                    >
                      {row[columnIndex] ?? ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CsvMatchStep;
