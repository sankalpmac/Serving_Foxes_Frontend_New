import { cn } from "../../utils/cn";

interface Tab {
  value: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (value: string) => void;
  fullWidth?: boolean; // true: tabs share the full width equally (login page). false: tabs sit on the left (Admin page).
}

// The tab switcher from the old app (grey bar, white active tab).
// The page keeps activeTab in its own state and shows the matching content.
const Tabs = ({ tabs, activeTab, onChange, fullWidth = true }: TabsProps) => {
  return (
    <div
      className={cn(
        "items-center rounded-lg bg-muted p-1 text-muted-foreground",
        fullWidth ? "grid h-9 w-full" : "flex h-auto w-full flex-wrap justify-start gap-1",
      )}
      style={fullWidth ? { gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` } : undefined}
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={cn(
            "inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            activeTab === tab.value && "bg-background text-foreground shadow",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default Tabs;
