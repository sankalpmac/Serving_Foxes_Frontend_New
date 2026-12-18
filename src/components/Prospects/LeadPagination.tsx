import Button from "../common/Button";
import Select from "../common/Select";

interface LeadPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

const PAGE_SIZE_OPTIONS = [100, 250, 500].map((size) => ({
  value: String(size),
  label: `${size} / page`,
}));

// "Leads 1–100 of 2,345  [100 / page]   Previous  Page 1 of 24  Next"
const LeadPagination = ({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: LeadPaginationProps) => {
  if (total === 0) return null;

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        Leads {first.toLocaleString()}–{last.toLocaleString()} of{" "}
        {total.toLocaleString()}
        <Select
          className="h-8 w-28"
          label="Rows per page"
          value={String(pageSize)}
          options={PAGE_SIZE_OPTIONS}
          onChange={(value) => onPageSizeChange(Number(value))}
        />
      </span>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <span className="text-sm text-muted-foreground">
          Page {page} of {pageCount}
        </span>
        <Button
          size="sm"
          variant="outline"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
};

export default LeadPagination;
