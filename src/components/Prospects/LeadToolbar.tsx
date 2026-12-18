import { Download, ListPlus, Plus, SlidersHorizontal } from "lucide-react";
import type { ChangeEvent, ReactNode } from "react";
import Button from "../common/Button";
import Input from "../common/Input";

interface LeadToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  showFilters: boolean;
  activeFilterCount: number;
  onToggleFilters: () => void;
  loading: boolean;
  matching: number; // leads that match the filters
  total: number; // all leads
  onAddLead?: () => void; // only given to admins, who are the only ones allowed to add leads
  importControls?: ReactNode; // Import CSV buttons (admins only), shown after Add lead
  selectedCount?: number; // ticked leads
  onAddToList?: () => void; // only given to managers
  onExportSelection?: () => void; // only given to managers
  children?: ReactNode; // extra controls after Filters (Pick, selection bar)
}

// Add lead, Add to list, Export selection, search box, Filters button, the extra controls passed in, and "Showing X of Y".
const LeadToolbar = ({
  search,
  onSearchChange,
  showFilters,
  activeFilterCount,
  onToggleFilters,
  loading,
  matching,
  total,
  onAddLead,
  importControls,
  selectedCount = 0,
  onAddToList,
  onExportSelection,
  children,
}: LeadToolbarProps) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {onAddLead && (
        <Button size="sm" onClick={onAddLead}>
          <Plus /> Add lead
        </Button>
      )}
      {importControls}
      {onAddToList && (
        <Button
          size="icon"
          variant="outline"
          className="size-8"
          disabled={selectedCount === 0}
          title={`Add to list${selectedCount > 0 ? ` (${selectedCount} selected)` : ""}`}
          aria-label="Add to list"
          onClick={onAddToList}
        >
          <ListPlus />
        </Button>
      )}
      {onExportSelection && (
        <Button
          size="icon"
          variant="outline"
          className="size-8"
          disabled={selectedCount === 0}
          title={`Export selection${selectedCount > 0 ? ` (${selectedCount})` : ""}`}
          aria-label="Export selection"
          onClick={onExportSelection}
        >
          <Download />
        </Button>
      )}
      <Input
        placeholder="Search name, email, phone, company, notes…"
        className="w-64"
        value={search}
        onChange={(e: ChangeEvent<HTMLInputElement>) =>
          onSearchChange(e.target.value)
        }
      />
      <Button
        size="sm"
        variant={showFilters || activeFilterCount > 0 ? "secondary" : "outline"}
        onClick={onToggleFilters}
      >
        <SlidersHorizontal /> Filters
        {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
      </Button>
      {children}
      <span className="ml-auto whitespace-nowrap text-sm text-muted-foreground">
        {loading ? "Loading… " : ""}Showing {matching.toLocaleString()} of{" "}
        {total.toLocaleString()}
      </span>
    </div>
  );
};

export default LeadToolbar;
