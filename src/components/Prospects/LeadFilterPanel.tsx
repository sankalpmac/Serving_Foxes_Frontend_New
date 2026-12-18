import type { LeadFilterOptions, LeadFilters } from "../../types";
import { humanize } from "../../utils/format";
import Label from "../common/Label";
import Select from "../common/Select";

interface LeadFilterPanelProps {
  filters: LeadFilters;
  options: LeadFilterOptions | null;
  onChange: (name: keyof LeadFilters, value: string) => void;
}

interface Option {
  value: string;
  label: string;
}

// Turns ["new", "contacted"] into options with readable labels.
const fromList = (values: string[] = []): Option[] =>
  values.map((value) => ({ value, label: humanize(value) }));

// All the filter dropdowns (opened with the Filters button), same choices as the old app.
const LeadFilterPanel = ({
  filters,
  options,
  onChange,
}: LeadFilterPanelProps) => {
  const fields: {
    name: keyof LeadFilters;
    label: string;
    options: Option[];
  }[] = [
    {
      name: "assignee",
      label: "Assigned caller",
      options: [
        { value: "all", label: "All callers" },
        { value: "__unassigned__", label: "Unassigned only" },
        ...(options?.callers ?? []).map((caller) => ({
          value: caller.id,
          label: caller.name,
        })),
      ],
    },
    {
      name: "callStatus",
      label: "Call status",
      options: [
        { value: "all", label: "Any call status" },
        { value: "not_called", label: "Not called" },
        { value: "assigned", label: "Assigned, not called" },
        { value: "called", label: "Called" },
      ],
    },
    {
      name: "outcome",
      label: "Last call outcome",
      options: [
        { value: "all", label: "Any outcome" },
        ...fromList(options?.outcomes),
      ],
    },
    {
      name: "called",
      label: "Last called",
      options: [
        { value: "all", label: "Any time" },
        { value: "never", label: "Never called" },
        { value: "7", label: "Last 7 days" },
        { value: "30", label: "Last 30 days" },
        { value: "stale", label: "Over 30 days ago" },
      ],
    },
    {
      name: "leadStatus",
      label: "Lead status",
      options: [
        { value: "all", label: "Any lead status" },
        ...fromList(options?.statuses),
      ],
    },
    {
      name: "source",
      label: "Source",
      options: [
        { value: "all", label: "Any source" },
        ...fromList(options?.sources),
      ],
    },
    {
      name: "csvFile",
      label: "CSV file",
      options: [
        { value: "all", label: "Any CSV" },
        { value: "__in_none__", label: "Not in any CSV" },
        ...(options?.csvFiles ?? []).map((file) => ({
          value: file.id,
          label: file.label,
        })),
      ],
    },
    {
      name: "list",
      label: "Email list",
      options: [
        { value: "all", label: "Any list" },
        { value: "__in_any__", label: "In at least one list" },
        { value: "__in_none__", label: "Not in any list" },
        ...(options?.emailLists ?? []).map((list) => ({
          value: list.id,
          label: `In “${list.name}”`,
        })),
      ],
    },
    {
      name: "contact",
      label: "Contact details",
      options: [
        { value: "all", label: "Any details" },
        { value: "has_email", label: "Has email" },
        { value: "no_email", label: "Missing email" },
        { value: "has_phone", label: "Has phone" },
        { value: "no_phone", label: "Missing phone" },
        { value: "has_website", label: "Has website" },
        { value: "no_website", label: "Missing website" },
        { value: "needs_email", label: "Website, needs email" },
        { value: "finder_email", label: "Email found by finder" },
        { value: "unread_reply", label: "Has unread reply" },
        { value: "funding_sent", label: "Funding email sent" },
        { value: "energy_sent", label: "Energy email sent" },
        { value: "finder_not_found", label: "Finder found no email" },
        { value: "callable", label: "Callable (phone present)" },
      ],
    },
    {
      name: "added",
      label: "Added",
      options: [
        { value: "all", label: "Any time" },
        { value: "7", label: "Last 7 days" },
        { value: "30", label: "Last 30 days" },
        { value: "older", label: "Older than 30 days" },
      ],
    },
    {
      name: "followUp",
      label: "Follow-up",
      options: [
        { value: "all", label: "Any" },
        { value: "any", label: "Has follow-up" },
        { value: "overdue", label: "Overdue" },
        { value: "today", label: "Due today" },
        { value: "upcoming", label: "Upcoming" },
        { value: "none", label: "No follow-up" },
      ],
    },
  ];

  return (
    <div className="surface-panel mt-2 grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
      {fields.map((field) => (
        <div key={field.name} className="space-y-1">
          <Label className="text-xs">{field.label}</Label>
          <Select
            label={field.label}
            value={filters[field.name]}
            options={field.options}
            onChange={(value) => onChange(field.name, value)}
          />
        </div>
      ))}
    </div>
  );
};

export default LeadFilterPanel;
