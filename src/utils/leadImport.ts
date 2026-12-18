import type {
  CsvDraft,
  CsvField,
  CsvMapping,
  ImportDupeStats,
  ParserExclusion,
  ParserResult,
} from "../types";

// The lead fields shown in "Match CSV columns" (same as the old app)
export const CSV_FIELDS: {
  key: CsvField;
  label: string;
  required?: boolean;
}[] = [
  { key: "fullName", label: "Full name", required: true },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone", required: true },
  { key: "company", label: "Company" },
  { key: "jobTitle", label: "Job title" },
  { key: "website", label: "Website" },
];

export const emptyCsvMapping = (): CsvMapping => ({
  fullName: null,
  email: null,
  phone: null,
  company: null,
  jobTitle: null,
  website: null,
});

export const mappingDecidedCount = (mapping: CsvMapping): number => {
  return CSV_FIELDS.filter((field) => mapping[field.key] !== null).length;
};

// Every field decided, and Full name and Phone are matched to a column.
export const mappingComplete = (mapping: CsvMapping): boolean => {
  return (
    mappingDecidedCount(mapping) === CSV_FIELDS.length &&
    mapping.fullName !== null &&
    mapping.fullName !== -1 &&
    mapping.phone !== null &&
    mapping.phone !== -1
  );
};

// Splits one CSV line into cells. Handles "quoted, cells" and "" inside quotes.
const splitCsvLine = (line: string): string[] => {
  const cells: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else quoted = !quoted;
    } else if (char === "," && !quoted) {
      cells.push(current);
      current = "";
    } else current += char;
  }
  cells.push(current);
  return cells.map((cell) => cell.trim());
};

// The text of a CSV file -> its header and rows (empty lines are skipped).
export const readCsvText = (
  text: string,
): { header: string[]; rows: string[][] } => {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  return {
    header: lines.length > 0 ? splitCsvLine(lines[0]) : [],
    rows: lines.slice(1).map(splitCsvLine),
  };
};

// The value of one cell, or null when the field isn't matched or the cell is empty.
export const cellValue = (
  row: string[],
  index: number | null,
): string | null => {
  return index !== null && index >= 0 && row[index] ? row[index].trim() : null;
};

// UK phone key: digits only, last 10 digits, so "+44 7700 900123" and "07700900123" are the same.
// Same rule as norm_phone() in the database.
export const phoneKey = (phone: string | null | undefined): string | null => {
  const digits = (phone ?? "").replace(/\D/g, "");
  return digits.length >= 7 ? digits.slice(-10) : null;
};

// Counts how the CSV's rows compare to existing leads before importing.
// A row repeated in the file AND already in Leads counts as existing, not repeated.
export const countImportDuplicates = (
  phones: (string | null)[],
  existingKeys: Set<string>,
): ImportDupeStats => {
  const seen = new Set<string>();
  const stats: ImportDupeStats = {
    total: phones.length,
    newCount: 0,
    existing: 0,
    repeated: 0,
    noPhone: 0,
  };
  for (const phone of phones) {
    const key = phoneKey(phone);
    if (!key) stats.noPhone += 1;
    else if (existingKeys.has(key)) stats.existing += 1;
    else if (seen.has(key)) stats.repeated += 1;
    else {
      seen.add(key);
      stats.newCount += 1;
    }
  }
  return stats;
};

// The column holding the Companies House number or the country, if the file has one
// (they help the Lead Parser but are not saved).
export const findColumn = (draft: CsvDraft, pattern: RegExp): number => {
  return draft.header.findIndex((column) => pattern.test(column.trim()));
};
export const COMPANY_NUMBER_COLUMN =
  /company.?(no|number|reg)|^crn$|registration.?number/i;
export const COUNTRY_COLUMN = /^country$/i;

export const EXCLUSION_LABEL: Record<ParserExclusion, string> = {
  no_number: "No usable phone number",
  not_active: "Company not Active on Companies House",
};

export const PARSER_BATCH = 25; // rows per Lead Parser call
export const SAVE_BATCH = 500; // leads per save call

// A row is saved only with a usable phone AND Companies House status exactly "Active".
export const parserDecision = (
  result: ParserResult | undefined,
): { keep: true } | { keep: false; reason: ParserExclusion } => {
  if (!result || !String(result.phone_e164 ?? "").trim())
    return { keep: false, reason: "no_number" };
  if (String(result.ch_status ?? "") !== "Active")
    return { keep: false, reason: "not_active" };
  return { keep: true };
};

// The parser's score as a number, or null.
export const parserScore = (value: unknown): number | null => {
  const score =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : NaN;
  return Number.isFinite(score) ? score : null;
};

// [1,2,3,4,5] with size 2 -> [[1,2],[3,4],[5]]
export const inBatches = <T>(items: T[], size: number): T[][] => {
  const batches: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    batches.push(items.slice(i, i + size));
  }
  return batches;
};

// The "i" button's example file
export const SAMPLE_CSV_ROWS = [
  ["full_name", "email", "phone", "company", "job_title", "website"],
  [
    "Amelia Hart",
    "amelia.hart@example.com",
    "+441234567890",
    "Northwind Traders",
    "Marketing Manager",
    "https://northwind.example.com",
  ],
  [
    "Rajesh Kumar",
    "rajesh@example.com",
    "+919876543210",
    "Orbit Systems",
    "Operations Lead",
    "https://orbit.example.com",
  ],
];
