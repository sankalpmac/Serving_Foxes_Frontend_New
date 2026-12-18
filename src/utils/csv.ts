import type { ListLead } from "../types";

// Cells starting with = + - @ are shown as text, so a spreadsheet never runs them as formulas.
const safeCell = (value: string | null): string => {
  const text = value ?? "";
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
};

// Saves the rows as a .csv file in the browser's downloads.
export const downloadCsv = (fileName: string, rows: (string | null)[][]) => {
  const csv = rows
    .map((row) =>
      row.map((cell) => `"${safeCell(cell).replace(/"/g, '""')}"`).join(","),
    )
    .join("\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8;" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};

// The same columns as the old app's lead exports.
export const leadsToCsvRows = (leads: ListLead[]): (string | null)[][] => [
  ["Name", "Email", "Phone", "Company", "Job title", "Website", "Source"],
  ...leads.map((lead) => [
    lead.fullName,
    lead.email,
    lead.phone,
    lead.company,
    lead.jobTitle,
    lead.website,
    lead.source,
  ]),
];

// "Spring campaign" -> "spring-campaign.csv"
export const csvFileName = (name: string): string => {
  return `${name.replace(/\W+/g, "-").toLowerCase()}.csv`;
};
