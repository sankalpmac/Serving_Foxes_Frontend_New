import { cn } from "../../utils/cn";

export interface QuickView {
  label: string;
  active: boolean;
  onClick: () => void;
}

interface LeadQuickViewsProps {
  views: QuickView[];
}

// The round "Quick views" buttons under the search box.
const LeadQuickViews = ({ views }: LeadQuickViewsProps) => {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <span className="text-xs text-muted-foreground">Quick views:</span>
      {views.map((view) => (
        <button
          key={view.label}
          type="button"
          onClick={view.onClick}
          className={cn(
            "cursor-pointer rounded-full border px-2.5 py-1 text-xs transition-colors",
            view.active
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-muted-foreground hover:bg-muted",
          )}
        >
          {view.label}
        </button>
      ))}
    </div>
  );
};

export default LeadQuickViews;
