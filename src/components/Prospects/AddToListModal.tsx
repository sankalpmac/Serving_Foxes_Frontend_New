import Button from "../common/Button";
import Modal from "../common/Modal";
import Select from "../common/Select";

interface AddToListModalProps {
  open: boolean;
  selectedCount: number;
  lists: { id: string; name: string }[];
  listId: string; // the chosen list, "" when none
  adding: boolean;
  onListChange: (listId: string) => void;
  onAdd: () => void;
  onClose: () => void;
}

// "Add to email list": puts the ticked leads into one list.
const AddToListModal = ({
  open,
  selectedCount,
  lists,
  listId,
  adding,
  onListChange,
  onAdd,
  onClose,
}: AddToListModalProps) => {
  const listOptions = [
    { value: "", label: "Choose a list" },
    ...lists.map((list) => ({ value: list.id, label: list.name })),
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add to email list"
      description={`${selectedCount} lead${selectedCount === 1 ? "" : "s"} selected.`}
      footer={
        <Button disabled={!listId || adding} onClick={onAdd}>
          {adding ? "Adding…" : "Add"}
        </Button>
      }
    >
      {lists.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No lists yet — create one in the Email lists tab.
        </p>
      ) : (
        <Select
          value={listId}
          options={listOptions}
          onChange={onListChange}
          label="Email list"
        />
      )}
    </Modal>
  );
};

export default AddToListModal;
