import type { EmailList, ListLead } from "../../types";
import { humanize } from "../../utils/format";
import Badge from "../common/Badge";
import Modal from "../common/Modal";
import { Table, Td, Th, Tr } from "../common/Table";

interface EmailListPreviewModalProps {
  list: EmailList | null; // null keeps the window closed
  leads: ListLead[];
  loading: boolean;
  previewLimit: number; // how many leads View loads (the latest ones)
  onClose: () => void;
}

// "View": the latest leads added to a list.
const EmailListPreviewModal = ({
  list,
  leads,
  loading,
  previewLimit,
  onClose,
}: EmailListPreviewModalProps) => {
  if (!list) return null;

  const count = list.leadCount;
  const description = `${count.toLocaleString()} lead${count === 1 ? "" : "s"} in this list${
    count > previewLimit
      ? ` — showing the latest ${previewLimit}, use Export for all`
      : ""
  }`;

  return (
    <Modal
      open
      onClose={onClose}
      title={list.name}
      description={description}
      className="max-w-2xl"
    >
      <div className="max-h-96 overflow-auto">
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Phone</Th>
              <Th>Company</Th>
              <Th>Website</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <Tr key={lead.id}>
                <Td className="font-medium">{lead.fullName}</Td>
                <Td>{lead.email ?? "—"}</Td>
                <Td>{lead.phone ?? "—"}</Td>
                <Td>{lead.company ?? "—"}</Td>
                <Td className="max-w-40 truncate">
                  {lead.website ? (
                    <a
                      href={
                        /^https?:\/\//i.test(lead.website)
                          ? lead.website
                          : `https://${lead.website}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline"
                    >
                      {lead.website.replace(/^https?:\/\//i, "")}
                    </a>
                  ) : (
                    "—"
                  )}
                </Td>
                <Td>
                  <Badge variant="secondary">{humanize(lead.status)}</Badge>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Loading…
          </p>
        ) : leads.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No leads in this list yet — select leads in the Leads tab and use
            "Add to list".
          </p>
        ) : null}
      </div>
    </Modal>
  );
};

export default EmailListPreviewModal;
