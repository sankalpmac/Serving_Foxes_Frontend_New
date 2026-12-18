import { X } from "lucide-react";
import { useEffect } from "react";
import type { ReactNode } from "react";

interface SidePanelProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
}

// A panel that slides in from the right (the old app's "Sheet").
// Closes with the X, the Esc key, or a click on the dark background.
const SidePanel = ({
  open,
  onClose,
  title,
  description,
  children,
}: SidePanelProps) => {
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/80" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="fixed inset-y-0 right-0 z-50 flex h-full w-3/4 flex-col gap-4 overflow-y-auto border-l bg-background p-6 shadow-lg sm:max-w-md"
      >
        <div className="flex flex-col space-y-2 pr-6 text-left">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>

        {children}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 cursor-pointer rounded-sm opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="size-4" />
        </button>
      </div>
    </>
  );
};

export default SidePanel;
