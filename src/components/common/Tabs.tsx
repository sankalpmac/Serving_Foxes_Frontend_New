import { cn } from "../../utils/cn";

interface Tab {
  value: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (value: string) => void;
}

// The tab switcher from the old app (grey bar, white active tab).
// The page keeps activeTab in its own state and shows the matching content.
const Tabs = ({ tabs, activeTab, onChange }: TabsProps) => {
  return (
    <div
      className="grid h-9 w-full items-center rounded-lg bg-muted p-1 text-muted-foreground"
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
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
