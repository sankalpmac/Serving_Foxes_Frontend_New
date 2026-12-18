import { Info, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  checkImportPhones,
  finishImport,
  parseImportRows,
  saveImportLeads,
  startImport,
} from "../../api/leadImportApi";
import Button from "../../components/common/Button";
import CsvImportModal from "../../components/CsvImport/CsvImportModal";
import CsvPickModal from "../../components/CsvImport/CsvPickModal";
import ImportSummaryModal from "../../components/CsvImport/ImportSummaryModal";
import type {
  CsvDraft,
  CsvField,
  ExcludedRow,
  ImportDupeStats,
  ImportLead,
  ImportSummary,
  ParserResult,
} from "../../types";
import { downloadCsv } from "../../utils/csv";
import { handleApiError } from "../../utils/errorHandler";
import {
  COMPANY_NUMBER_COLUMN,
  COUNTRY_COLUMN,
  EXCLUSION_LABEL,
  PARSER_BATCH,
  SAMPLE_CSV_ROWS,
  SAVE_BATCH,
  cellValue,
  countImportDuplicates,
  emptyCsvMapping,
  findColumn,
  inBatches,
  parserDecision,
  parserScore,
  phoneKey,
  readCsvText,
} from "../../utils/leadImport";

interface CsvImportProps {
  onImported: () => void; // tells the Prospects page to load the list again
}

// One CSV row, read with the chosen column matching.
interface CsvRow {
  fullName: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  jobTitle: string | null;
  website: string | null;
  number: string | null; // Companies House number, only sent to the Lead Parser
  country: string | null; // only sent to the Lead Parser
}

const EXCLUDED_COLUMNS = [
  "full_name",
  "company",
  "email",
  "phone",
  "website",
  "ch_status",
  "parser_reason",
  "how_to_fix",
];

// The Import CSV and sample-file buttons, and the whole import flow (Admin only).
// Steps: pick a file -> match columns -> duplicate check -> Lead Parser check -> save -> summary.
const CsvImport = ({ onImported }: CsvImportProps) => {
  const [pickOpen, setPickOpen] = useState(false);
  const [draft, setDraft] = useState<CsvDraft | null>(null);
  const [step, setStep] = useState<2 | 3>(2);

  const [checking, setChecking] = useState(false);
  const [stats, setStats] = useState<ImportDupeStats | null>(null);
  const [existingKeys, setExistingKeys] = useState<Set<string>>(new Set());
  const [followUpKeys, setFollowUpKeys] = useState<Set<string>>(new Set());
  const [existingChoice, setExistingChoice] = useState<
    "skip" | "import" | null
  >(null);

  const [importing, setImporting] = useState(false);
  const [parseProgress, setParseProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [summary, setSummary] = useState<ImportSummary | null>(null);

  // ---------- step 1: pick a file ----------

  const openFile = async (file: File) => {
    const { header, rows } = readCsvText(await file.text());
    if (rows.length === 0) {
      toast.error("That file has no rows.");
      return;
    }
    setDraft({ fileName: file.name, header, rows, mapping: emptyCsvMapping() });
    setStep(2);
    setStats(null);
    setExistingChoice(null);
    setPickOpen(false);
  };

  const downloadSample = () => {
    downloadCsv("sample-leads.csv", SAMPLE_CSV_ROWS);
    toast.success("Sample CSV downloaded");
  };

  // ---------- step 2: match columns ----------

  const handleMappingChange = (field: CsvField, column: number) => {
    if (!draft) return;
    setDraft({ ...draft, mapping: { ...draft.mapping, [field]: column } });
  };

  // ---------- step 3: duplicate check ----------

  const handleNext = async () => {
    if (!draft) return;
    setChecking(true);
    try {
      const phones = draft.rows.map((row) =>
        cellValue(row, draft.mapping.phone),
      );
      const response = await checkImportPhones(
        phones.filter((phone): phone is string => phone !== null),
      );
      const existing = new Set(response.data.existing);
      setExistingKeys(existing);
      setFollowUpKeys(new Set(response.data.followUps));
      setStats(countImportDuplicates(phones, existing));
      setStep(3);
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setChecking(false);
    }
  };

  // ---------- step 4: check with the Lead Parser, save, show the summary ----------

  // Every row, read with the chosen matching (same rules as the old app).
  const readRows = (csv: CsvDraft): CsvRow[] => {
    const numberColumn = findColumn(csv, COMPANY_NUMBER_COLUMN);
    const countryColumn = findColumn(csv, COUNTRY_COLUMN);
    const m = csv.mapping;
    return csv.rows.map((row) => ({
      fullName:
        cellValue(row, m.fullName) ?? cellValue(row, m.email) ?? "Unknown",
      email: cellValue(row, m.email),
      phone: cellValue(row, m.phone),
      company: cellValue(row, m.company),
      jobTitle: cellValue(row, m.jobTitle),
      website: cellValue(row, m.website),
      number: cellValue(row, numberColumn),
      country: cellValue(row, countryColumn),
    }));
  };

  const toLead = (row: CsvRow, result?: ParserResult): ImportLead => ({
    fullName: row.fullName,
    email: row.email,
    phone: result?.phone_e164 ?? row.phone,
    company: row.company,
    jobTitle: row.jobTitle,
    website: row.website,
    phoneType: result?.phone_type ?? null,
    chStatus: result?.ch_status ?? null,
    chNumber: result?.ch_number ?? null,
    parserScore: result ? parserScore(result.score) : null,
    parserRoute: result?.route ?? null,
  });

  // Sends the rows to the Lead Parser 25 at a time and returns one result per row.
  const checkWithParser = async (rows: CsvRow[]): Promise<ParserResult[]> => {
    const results: ParserResult[] = [];
    setParseProgress({ done: 0, total: rows.length });
    try {
      for (const batch of inBatches(rows, PARSER_BATCH)) {
        const response = await parseImportRows(
          batch.map((row) => ({
            name: (row.company ?? row.fullName ?? "").slice(0, 500),
            ...(row.number ? { number: row.number } : {}),
            ...(row.email ? { email: row.email } : {}),
            ...(row.phone ? { phone: row.phone } : {}),
            ...(row.website ? { website: row.website } : {}),
            ...(row.country ? { country: row.country } : {}),
          })),
        );
        results.push(...response.data.results);
        setParseProgress({ done: results.length, total: rows.length });
      }
    } catch (error) {
      throw new Error(
        `Import stopped — nothing was saved. ${handleApiError(error)} Please try again later.`,
        {
          cause: error,
        },
      );
    } finally {
      setParseProgress(null);
    }
    return results;
  };

  // Saves the leads 500 at a time under one CSV entry. Returns how many were saved.
  const saveLeads = async (
    csv: CsvDraft,
    leads: ImportLead[],
  ): Promise<number> => {
    const start = await startImport(csv.fileName, csv.rows.length);
    const sourceId = start.data.sourceId;
    const toastId = toast.loading(`Saving 0 of ${leads.length}…`);
    let saved = 0;
    try {
      for (const batch of inBatches(leads, SAVE_BATCH)) {
        try {
          const response = await saveImportLeads(sourceId, batch);
          saved += response.data.saved;
        } catch (error) {
          throw new Error(
            `Stopped after ${saved} leads: ${handleApiError(error)}`,
            { cause: error },
          );
        }
        toast.loading(`Saving ${saved} of ${leads.length}…`, { id: toastId });
      }
    } finally {
      toast.dismiss(toastId);
      await finishImport(sourceId); // records the count, or removes the CSV entry if nothing was saved
    }
    return saved;
  };

  const handleImport = async () => {
    if (!draft) return;
    setImporting(true);
    try {
      const allRows = readRows(draft).filter(
        (row) => row.fullName || row.email,
      );
      // "Don't import them": drop rows whose phone is already in Leads.
      const rows =
        existingChoice === "skip"
          ? allRows.filter((row) => {
              const key = phoneKey(row.phone);
              return !key || !existingKeys.has(key);
            })
          : allRows;
      const skipped = allRows.length - rows.length;
      if (rows.length === 0) throw new Error("No usable rows found.");

      // Rows whose phone belongs to a lead with a follow-up are kept without the parser check.
      const isFollowUp = (row: CsvRow) => {
        const key = phoneKey(row.phone);
        return key !== null && followUpKeys.has(key);
      };
      const followUpRows = rows.filter(isFollowUp);
      const rowsToCheck = rows.filter((row) => !isFollowUp(row));

      const results = await checkWithParser(rowsToCheck);
      const excluded: ExcludedRow[] = [];
      const verified: ImportLead[] = [];
      rowsToCheck.forEach((row, index) => {
        const result = results[index];
        const decision = parserDecision(result);
        if (decision.keep) {
          verified.push(toLead(row, result));
        } else {
          excluded.push({
            reason: decision.reason,
            row: {
              full_name: row.fullName,
              company: row.company,
              email: row.email,
              phone: row.phone,
              website: row.website,
              ch_status: result?.ch_status ?? null,
              parser_reason: result?.reason ?? null,
              how_to_fix: result?.how_to_fix ?? null,
            },
          });
        }
      });

      const leadsToSave = [
        ...followUpRows.map((row) => toLead(row)),
        ...verified,
      ];
      const saved =
        leadsToSave.length > 0 ? await saveLeads(draft, leadsToSave) : 0;

      setSummary({
        fileName: draft.fileName,
        total: draft.rows.length,
        saved,
        followUps: followUpRows.length,
        skipped,
        excluded,
      });
      setDraft(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : handleApiError(error),
      );
    } finally {
      setImporting(false);
      onImported();
    }
  };

  const downloadExcluded = () => {
    if (!summary) return;
    downloadCsv(`excluded-${summary.fileName.replace(/\.csv$/i, "")}.csv`, [
      [...EXCLUDED_COLUMNS, "excluded_reason"],
      ...summary.excluded.map((excludedRow) => [
        ...EXCLUDED_COLUMNS.map((column) => excludedRow.row[column] ?? ""),
        EXCLUSION_LABEL[excludedRow.reason],
      ]),
    ]);
  };

  return (
    <>
      <Button
        size="icon"
        variant="outline"
        className="size-8"
        title="Import CSV"
        aria-label="Import CSV"
        onClick={() => setPickOpen(true)}
      >
        <Upload />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        className="size-8"
        title="CSV format — download a sample file"
        aria-label="Download sample CSV"
        onClick={downloadSample}
      >
        <Info />
      </Button>

      <CsvPickModal
        open={pickOpen}
        onFile={openFile}
        onWrongFile={() => toast.error("Please drop a .csv file.")}
        onClose={() => setPickOpen(false)}
      />

      <CsvImportModal
        draft={draft}
        step={step}
        stats={stats}
        checking={checking}
        existingChoice={existingChoice}
        importing={importing}
        parseProgress={parseProgress}
        onMappingChange={handleMappingChange}
        onExistingChoiceChange={setExistingChoice}
        onNext={handleNext}
        onBack={() => setStep(2)}
        onImport={handleImport}
        onClose={() => setDraft(null)}
      />

      <ImportSummaryModal
        summary={summary}
        onDownloadExcluded={downloadExcluded}
        onClose={() => setSummary(null)}
      />
    </>
  );
};

export default CsvImport;
