import type { ChangeEvent, FormEvent } from "react";
import type { NewEmailListData } from "../../types";
import Button from "../common/Button";
import Input from "../common/Input";
import Label from "../common/Label";

interface NewEmailListFormProps {
  formData: NewEmailListData;
  creating: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: FormEvent) => void;
}

// "New email list": a name and an optional description.
const NewEmailListForm = ({
  formData,
  creating,
  onChange,
  onSubmit,
}: NewEmailListFormProps) => {
  return (
    <form className="surface-panel p-5" onSubmit={onSubmit}>
      <h2 className="text-base font-semibold">New email list</h2>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <div className="space-y-1.5">
          <Label htmlFor="list-name">Name</Label>
          <Input
            id="list-name"
            name="name"
            className="w-56"
            value={formData.name}
            onChange={onChange}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="list-description">Description</Label>
          <Input
            id="list-description"
            name="description"
            className="w-72"
            value={formData.description}
            onChange={onChange}
          />
        </div>
        <Button type="submit" size="sm" disabled={creating}>
          {creating ? "Creating…" : "Create list"}
        </Button>
      </div>
    </form>
  );
};

export default NewEmailListForm;
