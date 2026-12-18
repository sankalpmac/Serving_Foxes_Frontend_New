import type { ChangeEvent, FormEvent } from "react";
import type { LeadFormData } from "../../types";
import Button from "../common/Button";
import Input from "../common/Input";
import Label from "../common/Label";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";

interface LeadFormModalProps {
  open: boolean;
  mode: "add" | "edit";
  formData: LeadFormData;
  saving: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSubmit: (e: FormEvent) => void;
  onClose: () => void;
}

const FIELDS: { name: keyof LeadFormData; label: string }[] = [
  { name: "fullName", label: "Full name" },
  { name: "email", label: "Email" },
  { name: "phone", label: "Phone" },
  { name: "company", label: "Company" },
  { name: "jobTitle", label: "Job title" },
  { name: "website", label: "Website" },
  { name: "source", label: "Source" },
];

// The same form for "Add lead" and "Edit lead" (same fields as the old app).
const LeadFormModal = ({
  open,
  mode,
  formData,
  saving,
  onChange,
  onSubmit,
  onClose,
}: LeadFormModalProps) => {
  const isAdd = mode === "add";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isAdd ? "Add lead" : "Edit lead"}
      description={
        isAdd
          ? "Enter what you know — only the name is required."
          : "Update the details — only the name is required."
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <div key={field.name} className="space-y-1.5">
              <Label htmlFor={`lead-${field.name}`}>{field.label}</Label>
              <Input
                id={`lead-${field.name}`}
                name={field.name}
                value={formData[field.name]}
                onChange={onChange}
                required={field.name === "fullName"}
              />
            </div>
          ))}
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="lead-notes">Notes</Label>
            <Textarea
              id="lead-notes"
              name="notes"
              value={formData.notes}
              onChange={onChange}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : isAdd ? "Save lead" : "Save changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default LeadFormModal;
