import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import type { ChangeEvent, DragEvent, KeyboardEvent } from "react";
import Modal from "../common/Modal";

interface CsvPickModalProps {
  open: boolean;
  onFile: (file: File) => void;
  onWrongFile: () => void; // something other than a .csv was dropped
  onClose: () => void;
}

const isCsv = (file: File) =>
  file.name.toLowerCase().endsWith(".csv") || file.type === "text/csv";

// "Import leads from CSV": drop a file or click to browse.
const CsvPickModal = ({
  open,
  onFile,
  onWrongFile,
  onClose,
}: CsvPickModalProps) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const browse = () => fileInput.current?.click();

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      browse();
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = Array.from(e.dataTransfer.files).find(isCsv);
    if (file) onFile(file);
    else onWrongFile();
  };

  const handleChosen = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
    e.target.value = ""; // so the same file can be chosen again
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      className="max-w-md"
      title="Import leads from CSV"
      description="Drag and drop a .csv file below, or browse for it. Not sure of the format? Use the “i” button to download a sample."
    >
      <div
        role="button"
        tabIndex={0}
        onClick={browse}
        onKeyDown={handleKeyDown}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors ${
          dragOver
            ? "border-primary bg-primary/5"
            : "border-border hover:bg-muted/40"
        }`}
      >
        <Upload className="size-8 text-muted-foreground" />
        <p className="text-sm font-medium">Drag and drop your CSV here</p>
        <p className="text-xs text-muted-foreground">
          or click to browse your files
        </p>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        aria-label="CSV file"
        onChange={handleChosen}
      />
    </Modal>
  );
};

export default CsvPickModal;
